import crypto from "crypto";

export type MetaSignedRequestPayload = {
  user_id?: string;
  algorithm?: string;
  issued_at?: number;
  [key: string]: unknown;
};

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + "=".repeat(padLen), "base64");
}

/**
 * Verifies and parses Meta's signed_request parameter (HMAC-SHA256).
 * Returns decoded payload if valid, otherwise null.
 */
export function parseMetaSignedRequest(
  signedRequest: string,
  appSecret: string
): MetaSignedRequestPayload | null {
  if (!signedRequest || !appSecret) return null;
  const parts = signedRequest.split(".");
  if (parts.length !== 2) return null;

  const [encodedSig, encodedPayload] = parts;
  if (!encodedSig || !encodedPayload) return null;

  try {
    const receivedSig = base64UrlDecode(encodedSig);
    const expectedSig = crypto
      .createHmac("sha256", appSecret)
      .update(encodedPayload)
      .digest();

    if (
      receivedSig.length !== expectedSig.length ||
      !crypto.timingSafeEqual(receivedSig, expectedSig)
    ) {
      return null;
    }

    const payloadJson = base64UrlDecode(encodedPayload).toString("utf8");
    const payload = JSON.parse(payloadJson) as MetaSignedRequestPayload;
    if (
      payload.algorithm &&
      String(payload.algorithm).toUpperCase() !== "HMAC-SHA256"
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Verifies Meta Webhook X-Hub-Signature-256 header against raw request body.
 */
export function verifyMetaHubSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string
): boolean {
  if (!signatureHeader || !appSecret) return false;
  const prefix = "sha256=";
  if (!signatureHeader.startsWith(prefix)) return false;

  const receivedHex = signatureHeader.slice(prefix.length);
  const expectedHex = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  const bufA = Buffer.from(receivedHex, "utf8");
  const bufB = Buffer.from(expectedHex, "utf8");
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

export async function extractSignedRequestFromBody(req: Request): Promise<string> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = await req.json().catch(() => null);
    return typeof json?.signed_request === "string" ? json.signed_request : "";
  }
  if (contentType.includes("multipart/form-data")) {
    const fd = await req.formData().catch(() => null);
    return String(fd?.get("signed_request") || "");
  }
  const text = await req.text().catch(() => "");
  const params = new URLSearchParams(text);
  return params.get("signed_request") || "";
}
