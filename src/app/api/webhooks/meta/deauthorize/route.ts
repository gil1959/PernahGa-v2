import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { extractSignedRequestFromBody, parseMetaSignedRequest } from "@/lib/meta";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    endpoint: "meta-deauthorize",
  });
}

export async function POST(req: Request) {
  try {
    const signedRequest = await extractSignedRequestFromBody(req);
    if (!signedRequest) {
      return NextResponse.json({ error: "Missing signed_request" }, { status: 400 });
    }

    const settings = await prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: { metaAppSecret: true },
    });

    if (!settings?.metaAppSecret) {
      return NextResponse.json({ error: "Meta App Secret belum dikonfigurasi" }, { status: 503 });
    }

    const payload = parseMetaSignedRequest(signedRequest, settings.metaAppSecret);
    if (!payload?.user_id) {
      return NextResponse.json({ error: "Invalid signed_request" }, { status: 400 });
    }

    const metaUserId = String(payload.user_id);
    const confirmationCode = `DEAUTH-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

    await prisma.$transaction([
      prisma.socialAccount.updateMany({
        where: { metaUserId },
        data: {
          status: "DISCONNECTED",
          accessToken: "",
        },
      }),
      prisma.metaDeletionRequest.create({
        data: {
          confirmationCode,
          metaUserId,
          requestType: "DEAUTHORIZE",
          status: "COMPLETED",
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      confirmation_code: confirmationCode,
    });
  } catch (error) {
    console.error("Meta deauthorize webhook error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
