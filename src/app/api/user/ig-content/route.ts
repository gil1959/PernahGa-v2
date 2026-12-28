import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import {
  calculatePostCreditCost,
  type CaptionLengthTier,
  type ImageQualityTier,
  type ScheduleMode,
} from "@/lib/social-credits";
import { saveValidatedUpload } from "@/lib/upload";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const [business, settings] = await Promise.all([
      prisma.business.findUnique({
        where: { userId: session.userId },
        include: {
          socialAccounts: { orderBy: { createdAt: "desc" } },
          contentPlans: { orderBy: { createdAt: "desc" } },
        },
      }),
      prisma.systemSetting.findUnique({
        where: { id: "global" },
        select: {
          metaEnabled: true,
          metaAppId: true,
          metaConfigId: true,
          hermesEnabled: true,
          hermesApiUrl: true,
          hermesImageModel: true,
        },
      }),
    ]);

    if (!business) {
      return NextResponse.json({ unlocked: false });
    }

    return NextResponse.json({
      unlocked: business.igContentUnlocked,
      businessId: business.id,
      businessName: business.name,
      plan: business.plan,
      onboardingCompleted: business.onboardingCompleted,
      igCredits: business.igCredits,
      igCreditsMax: business.igCreditsMax,
      metaReady: Boolean(settings?.metaEnabled && settings?.metaAppId && settings?.metaConfigId),
      hermesReady: Boolean(settings?.hermesEnabled && settings?.hermesApiUrl),
      hermesImageModel: settings?.hermesImageModel || "Menunggu konfigurasi Admin",
      socialAccounts: business.socialAccounts.map((acc) => ({
        id: acc.id,
        platform: acc.platform,
        pageId: acc.pageId,
        pageName: acc.pageName,
        instagramId: acc.instagramId,
        instagramUsername: acc.instagramUsername,
        profilePictureUrl: acc.profilePictureUrl,
        status: acc.status,
      })),
      plans: business.contentPlans,
    });
  } catch (error) {
    console.error("Get IG content state error:", error);
    return NextResponse.json({ error: "Gagal memuat data konten Instagram." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const business = await prisma.business.findUnique({ where: { userId: session.userId } });
    if (!business || !business.igContentUnlocked) {
      return NextResponse.json(
        { error: "Fitur Konten Instagram belum terbuka pada paket Anda." },
        { status: 403 }
      );
    }

    const contentTypeHeader = req.headers.get("content-type") || "";
    let payload: Record<string, unknown> = {};
    let referenceImagePath: string | null = null;

    if (contentTypeHeader.includes("multipart/form-data")) {
      const fd = await req.formData();
      payload = {
        title: fd.get("title"),
        socialAccountId: fd.get("socialAccountId"),
        contentType: fd.get("contentType"),
        topicPrompt: fd.get("topicPrompt"),
        photoCount: fd.get("photoCount"),
        imageQuality: fd.get("imageQuality"),
        captionLength: fd.get("captionLength"),
        captionExample: fd.get("captionExample"),
        styleReference: fd.get("styleReference"),
        scheduleMode: fd.get("scheduleMode"),
        postsPerDay: fd.get("postsPerDay"),
        intervalDays: fd.get("intervalDays"),
        weeklyDays: fd.get("weeklyDays"),
      };
      const refFile = fd.get("referenceImage");
      if (refFile instanceof File && refFile.size > 0) {
        const saved = await saveValidatedUpload(refFile, "IMAGE", "partners");
        const filename = saved.relativePath.split("/").pop();
        referenceImagePath = `/api/media/partners/${filename}`;
      }
    } else {
      payload = (await req.json().catch(() => ({}))) || {};
    }

    const contentType = String(payload.contentType || "PHOTO").toUpperCase();
    if (contentType === "VIDEO") {
      return NextResponse.json(
        { error: "Generate konten Video / Reels sedang dalam tahap Coming Soon." },
        { status: 400 }
      );
    }

    const title = String(payload.title || "").trim().slice(0, 120) || "Jadwal Konten Otomatis";
    const topicPrompt = String(payload.topicPrompt || "").trim().slice(0, 3000);
    if (!topicPrompt || topicPrompt.length < 5) {
      return NextResponse.json(
        { error: "Deskripsi / topik postingan minimal 5 karakter." },
        { status: 400 }
      );
    }

    const photoCount = Math.min(10, Math.max(1, Math.round(Number(payload.photoCount) || 1)));
    const imageQuality: ImageQualityTier =
      payload.imageQuality === "HD_POSTER" ? "HD_POSTER" : "STANDARD";
    const captionLength: CaptionLengthTier =
      payload.captionLength === "SHORT"
        ? "SHORT"
        : payload.captionLength === "LONG"
        ? "LONG"
        : "MEDIUM";

    const scheduleMode: ScheduleMode = payload.scheduleMode === "WEEKLY" ? "WEEKLY" : "DAILY";
    const postsPerDay = Math.min(4, Math.max(1, Math.round(Number(payload.postsPerDay) || 1)));
    const intervalDays = Math.min(30, Math.max(1, Math.round(Number(payload.intervalDays) || 1)));

    let weeklyDaysJson: string | null = null;
    if (scheduleMode === "WEEKLY") {
      const rawDays = payload.weeklyDays;
      let parsedDays: string[] = ["Senin"];
      if (Array.isArray(rawDays)) {
        parsedDays = rawDays.map(String).filter(Boolean);
      } else if (typeof rawDays === "string" && rawDays.trim()) {
        try {
          const arr = JSON.parse(rawDays);
          if (Array.isArray(arr) && arr.length > 0) parsedDays = arr.map(String);
        } catch {
          parsedDays = rawDays.split(",").map((s) => s.trim()).filter(Boolean);
        }
      }
      weeklyDaysJson = JSON.stringify(parsedDays.length > 0 ? parsedDays : ["Senin"]);
    }

    const { creditsPerPost } = calculatePostCreditCost({
      photoCount,
      imageQuality,
      captionLength,
    });

    const socialAccountId =
      typeof payload.socialAccountId === "string" && payload.socialAccountId.trim()
        ? payload.socialAccountId.trim()
        : null;

    const created = await prisma.socialContentPlan.create({
      data: {
        businessId: business.id,
        socialAccountId,
        title,
        contentType: "PHOTO",
        topicPrompt,
        photoCount,
        imageQuality,
        captionLength,
        captionExample:
          typeof payload.captionExample === "string"
            ? payload.captionExample.trim().slice(0, 2000) || null
            : null,
        styleReference:
          typeof payload.styleReference === "string"
            ? payload.styleReference.trim().slice(0, 1500) || null
            : null,
        referenceImagePath,
        scheduleMode,
        postsPerDay,
        intervalDays,
        weeklyDaysJson,
        creditsPerPost,
        status: "ACTIVE",
        nextRunAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    return NextResponse.json({
      message: "Jadwal konten otomatis berhasil disimpan dan siap dieksekusi Hermes AI.",
      plan: created,
    });
  } catch (error) {
    console.error("Create IG content plan error:", error);
    const msg = error instanceof Error ? error.message : "Gagal menyimpan jadwal konten.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
