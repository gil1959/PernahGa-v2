import crypto from "crypto";
import { normalizeWhatsappNumber } from "@/lib/sanitize";

export function getMidtransEndpoints(isProduction: boolean) {
  return {
    snapApiUrl: isProduction
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions",
    snapScriptUrl: isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js",
    statusApiBase: isProduction
      ? "https://api.midtrans.com/v2"
      : "https://api.sandbox.midtrans.com/v2",
  };
}

function buildBasicAuth(serverKey: string): string {
  return `Basic ${Buffer.from(`${serverKey.trim()}:`).toString("base64")}`;
}

export async function createMidtransSnapTransaction(params: {
  serverKey: string;
  isProduction: boolean;
  orderCode: string;
  grossAmount: number;
  itemId: string;
  itemName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  finishUrl?: string;
}): Promise<{ token: string; redirect_url: string }> {
  const { snapApiUrl } = getMidtransEndpoints(params.isProduction);

  const payload: Record<string, unknown> = {
    transaction_details: {
      order_id: params.orderCode,
      gross_amount: Math.round(params.grossAmount),
    },
    item_details: [
      {
        id: params.itemId.slice(0, 50),
        price: Math.round(params.grossAmount),
        quantity: 1,
        name: params.itemName.slice(0, 50),
      },
    ],
    customer_details: {
      first_name: params.customerName.slice(0, 50),
      email: params.customerEmail,
      phone: params.customerPhone,
    },
  };

  if (params.finishUrl) {
    payload.callbacks = {
      finish: params.finishUrl,
    };
  }

  const res = await fetch(snapApiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: buildBasicAuth(params.serverKey),
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    redirect_url?: string;
    error_messages?: string[];
  };

  if (!res.ok || !data.token) {
    const detail = data.error_messages?.join(", ") || `HTTP ${res.status}`;
    throw new Error(`Midtrans Snap gagal membuat transaksi: ${detail}`);
  }

  return {
    token: data.token,
    redirect_url: data.redirect_url || "",
  };
}

export async function fetchMidtransTransactionStatus(
  orderCode: string,
  serverKey: string,
  isProduction: boolean
): Promise<{
  status_code?: string;
  transaction_status?: string;
  fraud_status?: string;
  transaction_id?: string;
  payment_type?: string;
  gross_amount?: string;
} | null> {
  const { statusApiBase } = getMidtransEndpoints(isProduction);
  const res = await fetch(`${statusApiBase}/${encodeURIComponent(orderCode)}/status`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: buildBasicAuth(serverKey),
    },
    cache: "no-store",
  });

  if (!res.ok) return null;
  return res.json();
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
  serverKey: string;
}): boolean {
  if (!params.signatureKey || !params.serverKey) return false;
  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${params.serverKey.trim()}`;
  const expected = crypto.createHash("sha512").update(raw).digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(params.signatureKey.trim(), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function mapMidtransStatus(
  transactionStatus?: string,
  fraudStatus?: string
): "PENDING" | "PAID" | "EXPIRED" | "FAILED" | "CANCELLED" {
  switch (transactionStatus) {
    case "settlement":
      return "PAID";
    case "capture":
      return fraudStatus === "challenge" ? "PENDING" : "PAID";
    case "pending":
      return "PENDING";
    case "expire":
      return "EXPIRED";
    case "cancel":
      return "CANCELLED";
    case "deny":
    case "failure":
      return "FAILED";
    default:
      return "PENDING";
  }
}

export function buildWhatsappUrl(adminWhatsapp: string | null | undefined, message: string): string {
  const phone = normalizeWhatsappNumber(adminWhatsapp);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
