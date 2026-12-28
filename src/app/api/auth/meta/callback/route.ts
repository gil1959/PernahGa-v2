import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTrustedSiteUrl, getUserFromSession } from "@/lib/auth";

function clearStateCookie(response: NextResponse) {
  response.cookies.set("pg_meta_oauth_state", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

type MetaPageItem = {
  id: string;
  name?: string;
  access_token?: string;
  picture?: { data?: { url?: string } };
  instagram_business_account?: {
    id: string;
    username?: string;
    name?: string;
    profile_picture_url?: string;
  };
};

export async function GET(req: Request) {
  const siteUrl = getTrustedSiteUrl(req);
  const cookieStore = await cookies();
  const savedState = cookieStore.get("pg_meta_oauth_state")?.value || "";
  const destBase = `${siteUrl}/dashboard/user/ig-content`;

  const redirectWith = (query: string) => {
    const res = NextResponse.redirect(`${destBase}?${query}`);
    clearStateCookie(res);
    return res;
  };

  try {
    const session = await getUserFromSession();
    if (!session) {
      const res = NextResponse.redirect(`${siteUrl}/login`);
      clearStateCookie(res);
      return res;
    }

    const { searchParams } = new URL(req.url);
    const oauthError = searchParams.get("error");
    const code = searchParams.get("code") || "";
    const returnedState = searchParams.get("state") || "";

    if (oauthError) {
      return redirectWith("error=meta_cancelled");
    }

    if (!code || !returnedState || !savedState) {
      return redirectWith("error=meta_state_invalid");
    }

    const bufA = Buffer.from(returnedState);
    const bufB = Buffer.from(savedState);
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return redirectWith("error=meta_state_invalid");
    }

    const settings = await prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: {
        metaEnabled: true,
        metaAppId: true,
        metaAppSecret: true,
      },
    });

    if (!settings?.metaEnabled || !settings.metaAppId || !settings.metaAppSecret) {
      return redirectWith("error=meta_disabled");
    }

    const redirectUri = `${siteUrl}/api/auth/meta/callback`;

    // 1. Exchange authorization code for short-lived User Access Token
    const tokenParams = new URLSearchParams({
      client_id: settings.metaAppId,
      client_secret: settings.metaAppSecret,
      redirect_uri: redirectUri,
      code,
    });
    const tokenRes = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?${tokenParams.toString()}`
    );
    const tokenData = await tokenRes.json().catch(() => null);
    if (!tokenRes.ok || !tokenData?.access_token) {
      console.error("Meta code exchange failed:", tokenData);
      return redirectWith("error=meta_token_failed");
    }

    let userAccessToken: string = tokenData.access_token;
    let expiresInSec: number = Number(tokenData.expires_in) || 60 * 24 * 3600;

    // 2. Exchange for 60-day long-lived User Access Token
    const llParams = new URLSearchParams({
      grant_type: "fb_exchange_token",
      client_id: settings.metaAppId,
      client_secret: settings.metaAppSecret,
      fb_exchange_token: userAccessToken,
    });
    const llRes = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?${llParams.toString()}`
    );
    const llData = await llRes.json().catch(() => null);
    if (llRes.ok && llData?.access_token) {
      userAccessToken = llData.access_token;
      expiresInSec = Number(llData.expires_in) || 60 * 24 * 3600;
    }

    // 3. Identify Meta User ID
    const meRes = await fetch(
      `https://graph.facebook.com/v21.0/me?fields=id,name&access_token=${encodeURIComponent(
        userAccessToken
      )}`
    );
    const meData = await meRes.json().catch(() => null);
    const metaUserId = typeof meData?.id === "string" ? meData.id : null;

    // 4. Fetch managed Facebook Pages and connected Instagram Business accounts
    const pagesRes = await fetch(
      `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,picture{url},instagram_business_account{id,username,name,profile_picture_url}&access_token=${encodeURIComponent(
        userAccessToken
      )}`
    );
    const pagesData = await pagesRes.json().catch(() => null);
    const pages: MetaPageItem[] = Array.isArray(pagesData?.data) ? pagesData.data : [];

    // Ensure Business exists for current user
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { business: true },
    });
    if (!user) {
      return redirectWith("error=meta_failed");
    }

    let businessId = user.business?.id;
    if (!businessId) {
      const createdBiz = await prisma.business.create({
        data: {
          userId: user.id,
          name: `Bisnis ${user.name}`,
          plan: "FREE",
        },
      });
      businessId = createdBiz.id;
    }

    const tokenExpiresAt = new Date(Date.now() + expiresInSec * 1000);
    let savedCount = 0;

    for (const page of pages) {
      const pageToken = page.access_token || userAccessToken;
      const existingPage = await prisma.socialAccount.findFirst({
        where: { businessId, platform: "FACEBOOK_PAGE", pageId: page.id },
      });

      if (existingPage) {
        await prisma.socialAccount.update({
          where: { id: existingPage.id },
          data: {
            metaUserId,
            pageName: page.name || existingPage.pageName,
            profilePictureUrl: page.picture?.data?.url || existingPage.profilePictureUrl,
            accessToken: pageToken,
            tokenExpiresAt,
            status: "CONNECTED",
          },
        });
      } else {
        await prisma.socialAccount.create({
          data: {
            businessId,
            platform: "FACEBOOK_PAGE",
            metaUserId,
            pageId: page.id,
            pageName: page.name || "Facebook Page",
            profilePictureUrl: page.picture?.data?.url || null,
            accessToken: pageToken,
            tokenExpiresAt,
            status: "CONNECTED",
          },
        });
      }
      savedCount += 1;

      const ig = page.instagram_business_account;
      if (ig?.id) {
        const existingIg = await prisma.socialAccount.findFirst({
          where: { businessId, platform: "INSTAGRAM", instagramId: ig.id },
        });
        if (existingIg) {
          await prisma.socialAccount.update({
            where: { id: existingIg.id },
            data: {
              metaUserId,
              pageId: page.id,
              pageName: page.name || existingIg.pageName,
              instagramUsername: ig.username || ig.name || existingIg.instagramUsername,
              profilePictureUrl: ig.profile_picture_url || existingIg.profilePictureUrl,
              accessToken: pageToken,
              tokenExpiresAt,
              status: "CONNECTED",
            },
          });
        } else {
          await prisma.socialAccount.create({
            data: {
              businessId,
              platform: "INSTAGRAM",
              metaUserId,
              pageId: page.id,
              pageName: page.name || null,
              instagramId: ig.id,
              instagramUsername: ig.username || ig.name || "Instagram Business",
              profilePictureUrl: ig.profile_picture_url || null,
              accessToken: pageToken,
              tokenExpiresAt,
              status: "CONNECTED",
            },
          });
        }
        savedCount += 1;
      }
    }

    return redirectWith(`meta_connected=${savedCount}`);
  } catch (error) {
    console.error("Meta OAuth callback error:", error);
    return redirectWith("error=meta_failed");
  }
}
