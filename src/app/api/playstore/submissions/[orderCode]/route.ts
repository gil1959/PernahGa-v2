import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { attachSessionCookie, getUserFromSession, signSessionToken } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import {
  buildWhatsappUrl,
  fetchMidtransTransactionStatus,
  mapMidtransStatus,
} from "@/lib/midtrans";
import { fulfillPaidOrder } from "@/lib/order-fulfill";
import { canUserEditPlayStoreAssets, getPlayStoreStatusMeta } from "@/lib/playstore-status";
import { formatRupiah, isSafeHttpUrl, isValidEmail } from "@/lib/sanitize";
import { saveValidatedUpload } from "@/lib/upload";

export async function GET(
  req: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    const { orderCode } = await context.params;
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token") || "";
    const session = await getUserFromSession();

    const order = await prisma.order.findUnique({
      where: { orderCode },
      include: {
        user: { select: { id: true, email: true, role: true } },
        servicePackage: true,
        playStoreSubmission: true,
      },
    });

    if (!order || order.category !== "PLAYSTORE_UPLOAD") {
      return NextResponse.json(
        { error: "Pesanan upload Play Store tidak ditemukan." },
        { status: 404 }
      );
    }

    const authorized =
      (token && token === order.accessToken) ||
      session?.role === "ADMIN" ||
      (session?.userId && session.userId === order.userId);

    if (!authorized) {
      return NextResponse.json({ error: "Tautan akses pesanan tidak valid." }, { status: 403 });
    }

    const settings = await prisma.systemSetting.findUnique({ where: { id: "global" } });

    let paymentStatus = order.paymentStatus;
    if (paymentStatus === "PENDING" && settings?.midtransServerKey) {
      const midtransStatus = await fetchMidtransTransactionStatus(
        order.orderCode,
        settings.midtransServerKey,
        Boolean(settings.midtransIsProduction)
      ).catch(() => null);

      if (midtransStatus?.transaction_status) {
        const mapped = mapMidtransStatus(
          midtransStatus.transaction_status,
          midtransStatus.fraud_status
        );
        if (mapped === "PAID") {
          paymentStatus = "PAID";
          await fulfillPaidOrder({
            orderId: order.id,
            transactionId: midtransStatus.transaction_id,
            paymentType: midtransStatus.payment_type,
          });
        } else if (mapped !== paymentStatus) {
          paymentStatus = mapped;
          await prisma.order.update({
            where: { id: order.id },
            data: { paymentStatus: mapped },
          });
        }
      }
    }

    const waMessage =
      `Halo PernahGa, saya telah menyelesaikan pembayaran dan pengiriman berkas aplikasi Play Store. Mohon segera diproses.\n\n` +
      `Kode Pesanan: ${order.orderCode}\n` +
      `Paket: ${order.packageName}\n` +
      `Nominal: ${formatRupiah(order.amount)}\n` +
      `Nama Aplikasi: ${order.playStoreSubmission?.appName || "Menunggu pengisian"}\n` +
      `Nama Pemesan: ${order.customerName}`;

    const statusMeta = getPlayStoreStatusMeta(order.playStoreSubmission?.status);

    const response = NextResponse.json({
      order: {
        orderCode: order.orderCode,
        accessToken: order.accessToken,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        packageName: order.packageName,
        amount: order.amount,
        paymentStatus,
        paidAt: order.paidAt,
        autoAccountCreated: order.autoAccountCreated,
        defaultPassword: order.autoAccountCreated ? order.defaultPasswordHint : null,
      },
      packageConfig: {
        name: order.servicePackage.name,
        includesIcon: order.servicePackage.includesIcon,
        includesFeatureGraphic: order.servicePackage.includesFeatureGraphic,
        includesScreenshots: order.servicePackage.includesScreenshots,
        includesPrivacyPolicy: order.servicePackage.includesPrivacyPolicy,
        includesStoreListing: order.servicePackage.includesStoreListing,
      },
      canEdit: canUserEditPlayStoreAssets(order.playStoreSubmission?.status),
      statusLabel: statusMeta.label,
      submission: order.playStoreSubmission
        ? {
            id: order.playStoreSubmission.id,
            appName: order.playStoreSubmission.appName,
            packageIdName: order.playStoreSubmission.packageIdName,
            shortDescription: order.playStoreSubmission.shortDescription,
            fullDescription: order.playStoreSubmission.fullDescription,
            appCategory: order.playStoreSubmission.appCategory,
            supportEmail: order.playStoreSubmission.supportEmail,
            supportWebsite: order.playStoreSubmission.supportWebsite,
            targetAudience: order.playStoreSubmission.targetAudience,
            privacyPolicyUrl: order.playStoreSubmission.privacyPolicyUrl,
            designBrief: order.playStoreSubmission.designBrief,
            aabOriginalName: order.playStoreSubmission.aabOriginalName,
            aabFileSize: order.playStoreSubmission.aabFileSize,
            status: order.playStoreSubmission.status,
            adminNotes: order.playStoreSubmission.adminNotes,
            playStoreUrl: order.playStoreSubmission.playStoreUrl,
            createdAt: order.playStoreSubmission.createdAt,
          }
        : null,
      whatsappUrl: buildWhatsappUrl(settings?.adminWhatsapp, waMessage),
    });

    if (paymentStatus === "PAID" && order.user && !session) {
      const jwtToken = signSessionToken({
        userId: order.user.id,
        role: order.user.role,
        email: order.user.email,
      });
      attachSessionCookie(response, jwtToken);
    }

    return response;
  } catch (error) {
    console.error("Get Play Store submission error:", error);
    return NextResponse.json({ error: "Gagal memuat detail pesanan." }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`playstore-submit:ip:${ip}`, 12, 15 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitResponse(limit.retryAfterSec);
    }

    const { orderCode } = await context.params;
    const formData = await req.formData();
    const token = String(formData.get("token") || "").trim();
    const recaptchaToken = String(formData.get("recaptchaToken") || "").trim();
    const session = await getUserFromSession();

    const captcha = await verifyRecaptchaToken(recaptchaToken, ip);
    if (!captcha.ok) {
      return NextResponse.json({ error: captcha.error }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { orderCode },
      include: {
        user: { select: { id: true, email: true, role: true } },
        servicePackage: true,
        playStoreSubmission: true,
      },
    });

    if (!order || order.category !== "PLAYSTORE_UPLOAD") {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const authorized =
      (token && token === order.accessToken) ||
      session?.role === "ADMIN" ||
      (session?.userId && session.userId === order.userId);

    if (!authorized) {
      return NextResponse.json({ error: "Tautan akses pesanan tidak valid." }, { status: 403 });
    }

    if (order.paymentStatus !== "PAID") {
      return NextResponse.json(
        { error: "Pembayaran pesanan ini belum terkonfirmasi lunas." },
        { status: 400 }
      );
    }

    if (
      order.playStoreSubmission &&
      !canUserEditPlayStoreAssets(order.playStoreSubmission.status)
    ) {
      return NextResponse.json(
        {
          error:
            "Berkas sudah masuk tahap publikasi ke Google Play Store sehingga tidak dapat diubah lagi.",
        },
        { status: 403 }
      );
    }

    const appName = String(formData.get("appName") || "").trim().slice(0, 80);
    const packageIdName = String(formData.get("packageIdName") || "").trim().slice(0, 120) || null;
    const shortDescription = String(formData.get("shortDescription") || "").trim().slice(0, 120);
    const fullDescription = String(formData.get("fullDescription") || "").trim().slice(0, 4000);
    const appCategory = String(formData.get("appCategory") || "").trim().slice(0, 60);
    const supportEmail = String(formData.get("supportEmail") || "").trim().toLowerCase();
    const supportWebsite = String(formData.get("supportWebsite") || "").trim().slice(0, 255) || null;
    const targetAudience = String(formData.get("targetAudience") || "").trim().slice(0, 120) || null;
    const contentRatingNotes =
      String(formData.get("contentRatingNotes") || "").trim().slice(0, 1000) || null;
    const privacyPolicyUrl =
      String(formData.get("privacyPolicyUrl") || "").trim().slice(0, 300) || null;
    const designBrief = String(formData.get("designBrief") || "").trim().slice(0, 2000) || null;

    if (!appName || appName.length < 2) {
      return NextResponse.json({ error: "Nama aplikasi wajib diisi." }, { status: 400 });
    }
    if (!shortDescription || !fullDescription || !appCategory) {
      return NextResponse.json(
        { error: "Deskripsi singkat, deskripsi lengkap, dan kategori aplikasi wajib diisi." },
        { status: 400 }
      );
    }
    if (!isValidEmail(supportEmail)) {
      return NextResponse.json({ error: "Email dukungan aplikasi tidak valid." }, { status: 400 });
    }
    if (supportWebsite && !isSafeHttpUrl(supportWebsite)) {
      return NextResponse.json(
        { error: "URL website dukungan harus diawali https:// atau http://." },
        { status: 400 }
      );
    }

    const pkg = order.servicePackage;
    if (!pkg.includesPrivacyPolicy) {
      if (!privacyPolicyUrl || !isSafeHttpUrl(privacyPolicyUrl)) {
        return NextResponse.json(
          {
            error: "Tautan Privacy Policy wajib diisi dengan URL valid (https://...).",
          },
          { status: 400 }
        );
      }
    } else if (privacyPolicyUrl && !isSafeHttpUrl(privacyPolicyUrl)) {
      return NextResponse.json(
        { error: "Format tautan Privacy Policy harus diawali https:// atau http://." },
        { status: 400 }
      );
    }

    const existing = order.playStoreSubmission;
    const aabFile = formData.get("aabFile") as File | null;
    const iconFile = formData.get("iconFile") as File | null;
    const featureGraphicFile = formData.get("featureGraphicFile") as File | null;
    const screenshotFiles = formData
      .getAll("screenshotFiles")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (!existing && (!aabFile || aabFile.size === 0)) {
      return NextResponse.json(
        { error: "File Android App Bundle (.aab) wajib diunggah." },
        { status: 400 }
      );
    }
    if (!pkg.includesIcon && !existing?.iconFilePath && (!iconFile || iconFile.size === 0)) {
      return NextResponse.json(
        { error: "File Icon aplikasi wajib diunggah untuk paket ini." },
        { status: 400 }
      );
    }
    if (
      !pkg.includesFeatureGraphic &&
      !existing?.featureGraphicPath &&
      (!featureGraphicFile || featureGraphicFile.size === 0)
    ) {
      return NextResponse.json(
        { error: "File Banner Feature Graphic wajib diunggah untuk paket ini." },
        { status: 400 }
      );
    }
    if (
      !pkg.includesScreenshots &&
      !existing?.screenshotPathsJson &&
      screenshotFiles.length < 2
    ) {
      return NextResponse.json(
        { error: "Unggah minimal 2 gambar screenshot aplikasi untuk paket ini." },
        { status: 400 }
      );
    }
    if (screenshotFiles.length > 8) {
      return NextResponse.json(
        { error: "Maksimal 8 gambar screenshot yang dapat diunggah sekaligus." },
        { status: 400 }
      );
    }

    const folderKey = `playstore_${order.orderCode}`;
    let aabFilePath = existing?.aabFilePath || "";
    let aabOriginalName = existing?.aabOriginalName || "";
    let aabFileSize = existing?.aabFileSize || 0;

    if (aabFile && aabFile.size > 0) {
      const savedAab = await saveValidatedUpload(aabFile, "AAB", folderKey);
      aabFilePath = savedAab.relativePath;
      aabOriginalName = savedAab.originalName;
      aabFileSize = savedAab.size;
    }

    let iconFilePath = existing?.iconFilePath || null;
    if (iconFile && iconFile.size > 0) {
      const savedIcon = await saveValidatedUpload(iconFile, "IMAGE", folderKey);
      iconFilePath = savedIcon.relativePath;
    }

    let featureGraphicPath = existing?.featureGraphicPath || null;
    if (featureGraphicFile && featureGraphicFile.size > 0) {
      const savedBanner = await saveValidatedUpload(featureGraphicFile, "IMAGE", folderKey);
      featureGraphicPath = savedBanner.relativePath;
    }

    let screenshotPathsJson = existing?.screenshotPathsJson || null;
    if (screenshotFiles.length > 0) {
      const savedShots: string[] = [];
      for (const shot of screenshotFiles) {
        const savedShot = await saveValidatedUpload(shot, "IMAGE", folderKey);
        savedShots.push(savedShot.relativePath);
      }
      screenshotPathsJson = JSON.stringify(savedShots);
    }

    const submission = await prisma.playStoreSubmission.upsert({
      where: { orderId: order.id },
      update: {
        appName,
        packageIdName,
        shortDescription,
        fullDescription,
        appCategory,
        supportEmail,
        supportWebsite,
        targetAudience,
        contentRatingNotes,
        aabFilePath,
        aabOriginalName,
        aabFileSize,
        iconFilePath,
        featureGraphicPath,
        screenshotPathsJson,
        privacyPolicyUrl,
        designBrief,
        status: "SUBMITTED",
      },
      create: {
        orderId: order.id,
        appName,
        packageIdName,
        shortDescription,
        fullDescription,
        appCategory,
        supportEmail,
        supportWebsite,
        targetAudience,
        contentRatingNotes,
        aabFilePath,
        aabOriginalName,
        aabFileSize,
        iconFilePath,
        featureGraphicPath,
        screenshotPathsJson,
        privacyPolicyUrl,
        designBrief,
        status: "SUBMITTED",
      },
    });

    const settings = await prisma.systemSetting.findUnique({ where: { id: "global" } });
    const waMessage =
      `Halo PernahGa, saya telah menyelesaikan pembayaran dan mengunggah seluruh berkas aplikasi Play Store. Mohon segera diproses.\n\n` +
      `Kode Pesanan: ${order.orderCode}\n` +
      `Paket: ${order.packageName}\n` +
      `Nominal: ${formatRupiah(order.amount)}\n` +
      `Nama Aplikasi: ${submission.appName}\n` +
      `File AAB: ${submission.aabOriginalName}\n` +
      `Pemesan: ${order.customerName} (${order.customerEmail})`;

    const dashboardRedirectUrl = `/dashboard/user/playstore-uploads?submitted=${order.orderCode}&token=${order.accessToken}`;

    const response = NextResponse.json({
      message: "Data dan berkas aplikasi berhasil disimpan.",
      submissionId: submission.id,
      whatsappUrl: buildWhatsappUrl(settings?.adminWhatsapp, waMessage),
      dashboardRedirectUrl,
    });

    if (order.user && !session) {
      const jwtToken = signSessionToken({
        userId: order.user.id,
        role: order.user.role,
        email: order.user.email,
      });
      attachSessionCookie(response, jwtToken);
    }

    return response;
  } catch (error) {
    console.error("Submit Play Store assets error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Gagal menyimpan data dan berkas aplikasi.",
      },
      { status: 400 }
    );
  }
}
