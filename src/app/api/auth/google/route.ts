import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTrustedSiteUrl } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function GET(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`google-oauth-start:ip:${ip}`, 20, 10 * 60 * 1000);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode") === "register" ? "register" : "login";
    const siteUrl = getTrustedSiteUrl(req);
    const fallbackUrl = `${siteUrl}/${mode}`;

    const settings = await prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: {
        googleAuthEnabled: true,
        googleClientId: true,
        googleClientSecret: true,
      },
    });

    if (
      !settings?.googleAuthEnabled ||
      !settings.googleClientId ||
      !settings.googleClientSecret
    ) {
      return NextResponse.redirect(`${fallbackUrl}?error=google_disabled`);
    }

    const state = crypto.randomBytes(32).toString("hex");
    const redirectUri = `${siteUrl}/api/auth/google/callback`;

    const params = new URLSearchParams({
      client_id: settings.googleClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account",
      access_type: "online",
    });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    const response = NextResponse.redirect(authUrl);

    response.cookies.set("pg_google_oauth_state", state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });
    response.cookies.set("pg_google_oauth_mode", mode, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });

    return response;
  } catch (error) {
    console.error("Google OAuth start error:", error);
    const siteUrl = getTrustedSiteUrl(req);
    return NextResponse.redirect(`${siteUrl}/login?error=google_failed`);
  }
}
