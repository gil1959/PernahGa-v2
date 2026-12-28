import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTrustedSiteUrl } from "@/lib/auth";
import { extractSignedRequestFromBody, parseMetaSignedRequest } from "@/lib/meta";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    endpoint: "meta-data-deletion",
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
    const confirmationCode = `PGDEL-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

    await prisma.$transaction([
      prisma.socialAccount.deleteMany({
        where: { metaUserId },
      }),
      prisma.metaDeletionRequest.create({
        data: {
          confirmationCode,
          metaUserId,
          requestType: "DATA_DELETION",
          status: "COMPLETED",
        },
      }),
    ]);

    const siteUrl = getTrustedSiteUrl(req);
    const statusUrl = `${siteUrl}/legal/penghapusan-data?code=${encodeURIComponent(
      confirmationCode
    )}`;

    return NextResponse.json({
      url: statusUrl,
      confirmation_code: confirmationCode,
    });
  } catch (error) {
    console.error("Meta data deletion callback error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
