import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTrustedSiteUrl, getUserFromSession } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function GET(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`meta-oauth-start:ip:${ip}`, 20, 10 * 60 * 1000);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

    const siteUrl = getTrustedSiteUrl(req);
    const session = await getUserFromSession();
    if (!session) {
      return NextResponse.redirect(`${siteUrl}/login`);
    }

    const settings = await prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: {
        metaEnabled: true,
        metaAppId: true,
        metaAppSecret: true,
        metaConfigId: true,
      },
    });

    if (
      !settings?.metaEnabled ||
      !settings.metaAppId ||
      !settings.metaAppSecret ||
      !settings.metaConfigId
    ) {
      return NextResponse.redirect(`${siteUrl}/dashboard/user/ig-content?error=meta_disabled`);
    }

    const state = crypto.randomBytes(32).toString("hex");
    const redirectUri = `${siteUrl}/api/auth/meta/callback`;

    const params = new URLSearchParams({
      client_id: settings.metaAppId,
      redirect_uri: redirectUri,
      state,
      config_id: settings.metaConfigId,
      response_type: "code",
      override_default_response_type: "true",
    });

    const authUrl = `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`;
    const response = NextResponse.redirect(authUrl);

    response.cookies.set("pg_meta_oauth_state", state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });

    return response;
  } catch (error) {
    console.error("Meta OAuth start error:", error);
    const siteUrl = getTrustedSiteUrl(req);
    return NextResponse.redirect(`${siteUrl}/dashboard/user/ig-content?error=meta_failed`);
  }
}
