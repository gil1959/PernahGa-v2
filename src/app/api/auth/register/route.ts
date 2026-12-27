import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { isValidEmail, normalizeEmail } from "@/lib/sanitize";
import { saveValidatedUpload } from "@/lib/upload";

function generateOTP(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`register:ip:${ip}`, 8, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSec);
    }

    const formData = await req.formData();

    const name = String(formData.get("name") || "").trim();
    const email = normalizeEmail(String(formData.get("email") || ""));
    const phone = String(formData.get("phone") || "").trim();
    const password = String(formData.get("password") || "");
    const businessName = String(formData.get("businessName") || "").trim();
    const recaptchaToken = String(formData.get("recaptchaToken") || "").trim();
    const businessLicenseFile = formData.get("businessLicense") as File | null;

    const captcha = await verifyRecaptchaToken(recaptchaToken, ip);
    if (!captcha.ok) {
      return NextResponse.json({ error: captcha.error }, { status: 400 });
    }

    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json({ error: "Nama lengkap minimal 2 karakter" }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Format email tidak valid" }, { status: 400 });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: "Password harus minimal 8 karakter" },
        { status: 400 }
      );
    }

    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 });
    }

    if (phone) {
      const existingPhone = await prisma.user.findFirst({ where: { phone } });
      if (existingPhone) {
        return NextResponse.json(
          { error: "Nomor WhatsApp sudah terdaftar" },
          { status: 400 }
        );
      }
    }

    let licensePath: string | null = null;
    if (businessLicenseFile && businessLicenseFile.size > 0) {
      try {
        const saved = await saveValidatedUpload(businessLicenseFile, "DOCUMENT", "licenses");
        licensePath = saved.relativePath;
      } catch (uploadErr) {
        return NextResponse.json(
          { error: uploadErr instanceof Error ? uploadErr.message : "Berkas dokumen tidak valid" },
          { status: 400 }
        );
      }
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const sysSettings = await prisma.systemSetting.findUnique({ where: { id: "global" } });
    const isSmtpEnabled = Boolean(sysSettings?.smtpEnabled && sysSettings?.smtpHost);
    const isAutoVerified = !isSmtpEnabled;

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        passwordHash,
        role: "USER",
        emailVerified: isAutoVerified,
      },
    });

    await prisma.business.create({
      data: {
        name: businessName !== "" ? businessName.slice(0, 120) : `Bisnis ${name}`,
        businessLicense: licensePath,
        userId: user.id,
      },
    });

    if (isSmtpEnabled && sysSettings?.smtpHost) {
      const otp = generateOTP();
      await prisma.oTPCode.create({
        data: {
          userId: user.id,
          code: otp,
          purpose: "EMAIL_VERIFY",
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });

      const transporter = nodemailer.createTransport({
        host: sysSettings.smtpHost,
        port: sysSettings.smtpPort || 587,
        secure: sysSettings.smtpPort === 465,
        auth: {
          user: sysSettings.smtpUser || "",
          pass: sysSettings.smtpPass?.replace(/\s+/g, "") || "",
        },
      });

      try {
        const fromHeader = sysSettings.smtpFrom || '"PernahGa" <noreply@pernahga.com>';
        await transporter.sendMail({
          from: fromHeader,
          to: email,
          subject: "Kode Verifikasi Akun PernahGa",
          html: `
            <div style="font-family: Arial, sans-serif; max-w-md; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
              <h2 style="color: #333; text-align: center;">Verifikasi Akun PernahGa</h2>
              <p>Halo <strong>${name}</strong>,</p>
              <p>Terima kasih telah mendaftar di PernahGa. Masukkan kode OTP 6 digit berikut pada halaman verifikasi:</p>
              <div style="text-align: center; margin: 20px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #0060aa; padding: 10px 20px; border: 2px dashed #0060aa; border-radius: 8px;">${otp}</span>
              </div>
              <p style="color: #666; font-size: 14px;">Kode berlaku selama 15 menit.</p>
            </div>
          `,
        });
      } catch (mailError) {
        console.error("Failed to send OTP email:", mailError);
        return NextResponse.json(
          { error: "Gagal mengirim email verifikasi. Hubungi admin." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: "Registrasi berhasil, silakan cek email Anda untuk kode OTP.",
        requireOtp: true,
        email: user.email,
      });
    }

    return NextResponse.json({
      message: "Registrasi berhasil! Akun Anda langsung aktif.",
      requireOtp: false,
      email: user.email,
    });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
