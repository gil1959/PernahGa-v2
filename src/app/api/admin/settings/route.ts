import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import nodemailer from "nodemailer";
import { isSafeHttpUrl, normalizeWhatsappNumber } from "@/lib/sanitize";

export async function GET() {
  try {
    const user = await getUserFromSession();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let settings = await prisma.systemSetting.findUnique({ where: { id: "global" } });
    if (!settings) {
      settings = await prisma.systemSetting.create({ data: { id: "global" } });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Admin get settings error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getUserFromSession();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
    }

    const smtpEnabled = Boolean(body.smtpEnabled);
    const smtpHost = typeof body.smtpHost === "string" ? body.smtpHost.trim() : null;
    const smtpPort = body.smtpPort ? parseInt(String(body.smtpPort), 10) : null;
    const smtpUser = typeof body.smtpUser === "string" ? body.smtpUser.trim() : null;
    const smtpPass = typeof body.smtpPass === "string" ? body.smtpPass : null;
    const smtpFrom = typeof body.smtpFrom === "string" ? body.smtpFrom.trim() : null;

    const adminWhatsapp = normalizeWhatsappNumber(
      typeof body.adminWhatsapp === "string" ? body.adminWhatsapp : ""
    );

    const midtransEnabled = Boolean(body.midtransEnabled);
    const midtransIsProduction = Boolean(body.midtransIsProduction);
    const midtransMerchantId =
      typeof body.midtransMerchantId === "string" ? body.midtransMerchantId.trim() : null;
    const midtransClientKey =
      typeof body.midtransClientKey === "string" ? body.midtransClientKey.trim() : null;
    const midtransServerKey =
      typeof body.midtransServerKey === "string" ? body.midtransServerKey.trim() : null;

    const recaptchaEnabled = Boolean(body.recaptchaEnabled);
    const recaptchaSiteKey =
      typeof body.recaptchaSiteKey === "string" ? body.recaptchaSiteKey.trim() : null;
    const recaptchaSecretKey =
      typeof body.recaptchaSecretKey === "string" ? body.recaptchaSecretKey.trim() : null;
    const rawRecaptchaAdminUrl =
      typeof body.recaptchaAdminUrl === "string" && body.recaptchaAdminUrl.trim() !== ""
        ? body.recaptchaAdminUrl.trim()
        : "https://www.google.com/recaptcha/admin/create";

    const googleAuthEnabled = Boolean(body.googleAuthEnabled);
    const googleClientId =
      typeof body.googleClientId === "string" ? body.googleClientId.trim() : null;
    const googleClientSecret =
      typeof body.googleClientSecret === "string" ? body.googleClientSecret.trim() : null;

    const metaEnabled = Boolean(body.metaEnabled);
    const metaAppId = typeof body.metaAppId === "string" ? body.metaAppId.trim() : null;
    const metaAppSecret =
      typeof body.metaAppSecret === "string" ? body.metaAppSecret.trim() : null;
    const metaConfigId = typeof body.metaConfigId === "string" ? body.metaConfigId.trim() : null;
    const metaWebhookVerifyToken =
      typeof body.metaWebhookVerifyToken === "string"
        ? body.metaWebhookVerifyToken.trim()
        : null;

    const hermesEnabled = Boolean(body.hermesEnabled);
    const hermesApiUrl =
      typeof body.hermesApiUrl === "string" ? body.hermesApiUrl.trim() : null;
    const hermesApiKey =
      typeof body.hermesApiKey === "string" ? body.hermesApiKey.trim() : null;
    const hermesTextModel =
      typeof body.hermesTextModel === "string" ? body.hermesTextModel.trim() : null;
    const hermesImageModel =
      typeof body.hermesImageModel === "string" ? body.hermesImageModel.trim() : null;
    const waGatewayUrl =
      typeof body.waGatewayUrl === "string" ? body.waGatewayUrl.trim() : null;
    const waGatewayApiKey =
      typeof body.waGatewayApiKey === "string" ? body.waGatewayApiKey.trim() : null;

    if (!isSafeHttpUrl(rawRecaptchaAdminUrl)) {
      return NextResponse.json(
        { error: "Tautan konsol reCAPTCHA harus berupa URL HTTP atau HTTPS yang valid." },
        { status: 400 }
      );
    }

    if (midtransEnabled && (!midtransClientKey || !midtransServerKey)) {
      return NextResponse.json(
        { error: "Client Key dan Server Key Midtrans wajib diisi saat Midtrans diaktifkan." },
        { status: 400 }
      );
    }

    if (recaptchaEnabled && (!recaptchaSiteKey || !recaptchaSecretKey)) {
      return NextResponse.json(
        { error: "Site Key dan Secret Key Google reCAPTCHA wajib diisi saat reCAPTCHA diaktifkan." },
        { status: 400 }
      );
    }

    if (googleAuthEnabled && (!googleClientId || !googleClientSecret)) {
      return NextResponse.json(
        { error: "Google Client ID dan Client Secret wajib diisi saat Login dengan Google diaktifkan." },
        { status: 400 }
      );
    }

    if (metaEnabled && (!metaAppId || !metaAppSecret || !metaConfigId)) {
      return NextResponse.json(
        {
          error:
            "Meta App ID, App Secret, dan Configuration ID wajib diisi saat Integrasi Meta diaktifkan.",
        },
        { status: 400 }
      );
    }

    if (hermesEnabled && (!hermesApiUrl || !hermesApiKey)) {
      return NextResponse.json(
        {
          error:
            "URL Endpoint dan API Key Hermes/AI wajib diisi saat AI Agent diaktifkan.",
        },
        { status: 400 }
      );
    }

    if (smtpEnabled) {
      if (!smtpHost || !smtpUser || !smtpPass) {
        return NextResponse.json(
          { error: "Host, User, dan Password SMTP wajib diisi saat SMTP diaktifkan." },
          { status: 400 }
        );
      }
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort || 587,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass.replace(/\s+/g, ""),
          },
        });
        await transporter.verify();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Koneksi ditolak";
        return NextResponse.json(
          { error: `Gagal terhubung ke SMTP: ${msg}` },
          { status: 400 }
        );
      }
    }

    const data = {
      smtpEnabled,
      smtpHost,
      smtpPort: Number.isNaN(smtpPort) ? null : smtpPort,
      smtpUser,
      smtpPass,
      smtpFrom,
      adminWhatsapp,
      midtransEnabled,
      midtransIsProduction,
      midtransMerchantId,
      midtransClientKey,
      midtransServerKey,
      recaptchaEnabled,
      recaptchaSiteKey,
      recaptchaSecretKey,
      recaptchaAdminUrl: rawRecaptchaAdminUrl,
      googleAuthEnabled,
      googleClientId,
      googleClientSecret,
      metaEnabled,
      metaAppId,
      metaAppSecret,
      metaConfigId,
      metaWebhookVerifyToken,
      hermesEnabled,
      hermesApiUrl,
      hermesApiKey,
      hermesTextModel,
      hermesImageModel,
      waGatewayUrl,
      waGatewayApiKey,
    };

    const settings = await prisma.systemSetting.upsert({
      where: { id: "global" },
      update: data,
      create: { id: "global", ...data },
    });

    return NextResponse.json({ message: "Pengaturan sistem berhasil disimpan", settings });
  } catch (error) {
    console.error("Admin post settings error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
