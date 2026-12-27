import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { attachSessionCookie, getTrustedSiteUrl, signSessionToken } from "@/lib/auth";
import { isSafeHttpUrl, isValidEmail, normalizeEmail } from "@/lib/sanitize";

function clearOAuthCookies(response: NextResponse) {
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
  response.cookies.set("pg_google_oauth_state", "", opts);
  response.cookies.set("pg_google_oauth_mode", "", opts);
}

export async function GET(req: Request) {
  const siteUrl = getTrustedSiteUrl(req);
  const cookieStore = await cookies();
  const savedState = cookieStore.get("pg_google_oauth_state")?.value || "";
  const mode = cookieStore.get("pg_google_oauth_mode")?.value === "register" ? "register" : "login";
  const fallbackUrl = `${siteUrl}/${mode}`;

  const redirectWithError = (errorCode: string) => {
    const res = NextResponse.redirect(`${fallbackUrl}?error=${encodeURIComponent(errorCode)}`);
    clearOAuthCookies(res);
    return res;
  };

  try {
    const { searchParams } = new URL(req.url);
    const oauthError = searchParams.get("error");
    const code = searchParams.get("code") || "";
    const returnedState = searchParams.get("state") || "";

    if (oauthError) {
      return redirectWithError("google_cancelled");
    }

    if (!code || !returnedState || !savedState) {
      return redirectWithError("google_state_invalid");
    }

    const bufA = Buffer.from(returnedState);
    const bufB = Buffer.from(savedState);
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return redirectWithError("google_state_invalid");
    }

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
      return redirectWithError("google_disabled");
    }

    const redirectUri = `${siteUrl}/api/auth/google/callback`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: settings.googleClientId,
        client_secret: settings.googleClientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }).toString(),
    });

    const tokenData = await tokenRes.json().catch(() => null);
    if (!tokenRes.ok || !tokenData?.access_token) {
      console.error("Google token exchange failed:", tokenData);
      return redirectWithError("google_token_failed");
    }

    const userInfoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = await userInfoRes.json().catch(() => null);
    const email = normalizeEmail(typeof profile?.email === "string" ? profile.email : "");
    const emailVerified = Boolean(profile?.email_verified);

    if (!userInfoRes.ok || !isValidEmail(email) || !emailVerified) {
      return redirectWithError("google_email_unverified");
    }

    const rawName = typeof profile?.name === "string" ? profile.name.trim() : "";
    const displayName = (rawName || email.split("@")[0] || "Pengguna").slice(0, 100);
    const rawPicture = typeof profile?.picture === "string" ? profile.picture.trim() : "";
    const safePicture = rawPicture && isSafeHttpUrl(rawPicture) ? rawPicture : null;

    let user = await prisma.user.findUnique({
      where: { email },
      include: { business: true },
    });

    if (!user) {
      const randomPassword = crypto.randomBytes(24).toString("hex");
      const passwordHash = await bcrypt.hash(randomPassword, 10);
      user = await prisma.user.create({
        data: {
          email,
          name: displayName,
          avatarUrl: safePicture,
          passwordHash,
          role: "USER",
          emailVerified: true,
          business: {
            create: {
              name: `Bisnis ${displayName}`,
              plan: "FREE",
            },
          },
        },
        include: { business: true },
      });
    } else {
      const updates: { emailVerified?: boolean; avatarUrl?: string | null } = {};
      if (!user.emailVerified) updates.emailVerified = true;
      if (!user.avatarUrl && safePicture) updates.avatarUrl = safePicture;

      if (Object.keys(updates).length > 0) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: updates,
          include: { business: true },
        });
      }

      if (user.role === "USER" && !user.business) {
        await prisma.business.create({
          data: {
            userId: user.id,
            name: `Bisnis ${user.name}`,
            plan: "FREE",
          },
        });
      }
    }

    const sessionToken = signSessionToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    const dest =
      user.role === "ADMIN" ? `${siteUrl}/dashboard/admin` : `${siteUrl}/dashboard/user`;

    const response = NextResponse.redirect(dest);
    clearOAuthCookies(response);
    attachSessionCookie(response, sessionToken);
    response.cookies.set("role", user.role, {
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return redirectWithError("google_failed");
  }
}
