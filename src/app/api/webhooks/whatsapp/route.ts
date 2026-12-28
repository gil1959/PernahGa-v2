import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyMetaHubSignature } from "@/lib/meta";

/**
 * Meta WhatsApp Cloud API Webhook Verification (GET)
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("hub.mode");
    const token = searchParams.get("hub.verify_token") || "";
    const challenge = searchParams.get("hub.challenge") || "";

    if (mode !== "subscribe" || !challenge) {
      return NextResponse.json({ status: "ok", endpoint: "whatsapp-webhook" });
    }

    const settings = await prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: { metaWebhookVerifyToken: true },
    });

    const expectedToken = settings?.metaWebhookVerifyToken?.trim() || "";
    if (!expectedToken || !token) {
      return new Response("Forbidden", { status: 403 });
    }

    const bufA = Buffer.from(token, "utf8");
    const bufB = Buffer.from(expectedToken, "utf8");
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return new Response("Forbidden", { status: 403 });
    }

    return new Response(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  } catch (error) {
    console.error("WhatsApp webhook GET error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

/**
 * Meta WhatsApp Cloud API Webhook Event Receiver (POST)
 */
export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-hub-signature-256");

    const settings = await prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: { metaAppSecret: true },
    });

    if (settings?.metaAppSecret) {
      const valid = verifyMetaHubSignature(rawBody, signature, settings.metaAppSecret);
      if (!valid) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    // Event acknowledged (AI CS message handler will be attached here in the next phase)
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("WhatsApp webhook POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
