import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import nodemailer from "nodemailer";
import { getTrustedSiteUrl } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { isValidEmail, normalizeEmail } from "@/lib/sanitize";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`reset-pw:ip:${ip}`, 6, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSec);
    }

    const body = await req.json().catch(() => null);
    const email = normalizeEmail(typeof body?.email === "string" ? body.email : "");
    const recaptchaToken =
      typeof body?.recaptchaToken === "string" ? body.recaptchaToken : undefined;

    const captcha = await verifyRecaptchaToken(recaptchaToken, ip);
    if (!captcha.ok) {
      return NextResponse.json({ error: captcha.error }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ message: "Jika email terdaftar, link telah dikirim." });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ message: "Jika email terdaftar, link telah dikirim." });
    }

    const sysSettings = await prisma.systemSetting.findUnique({ where: { id: "global" } });
    if (!sysSettings?.smtpEnabled || !sysSettings?.smtpHost) {
      return NextResponse.json(
        { error: "Fitur email (SMTP) sedang dinonaktifkan oleh Admin" },
        { status: 400 }
      );
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    await prisma.oTPCode.deleteMany({
      where: { userId: user.id, purpose: "PASSWORD_RESET" },
    });

    await prisma.oTPCode.create({
      data: {
        userId: user.id,
        code: resetToken,
        purpose: "PASSWORD_RESET",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });

    const transporter = nodemailer.createTransport({
      host: sysSettings.smtpHost,
      port: sysSettings.smtpPort ? parseInt(sysSettings.smtpPort.toString(), 10) : 587,
      secure: sysSettings.smtpPort === 465,
      auth: {
        user: sysSettings.smtpUser || "",
        pass: sysSettings.smtpPass?.replace(/\s+/g, "") || "",
      },
    });

    const baseUrl = getTrustedSiteUrl(req);
    const resetLink = `${baseUrl}/lupa-password/ubah?token=${resetToken}`;

    const fromHeader = sysSettings.smtpFrom || '"PernahGa" <noreply@pernahga.com>';
    await transporter.sendMail({
      from: fromHeader,
      to: email,
      subject: "Reset Password Akun PernahGa",
      html: `
        <div style="font-family: Arial, sans-serif; max-w-md; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #333; text-align: center;">Reset Password PernahGa</h2>
          <p>Halo <strong>${user.name}</strong>,</p>
          <p>Klik tombol berikut untuk mengatur ulang password akun PernahGa Anda:</p>
          <div style="text-align: center; margin: 20px 0;">
            <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #000; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold;">Ubah Password</a>
          </div>
          <p style="color: #666; font-size: 14px;">Tautan ini berlaku selama 30 menit.</p>
        </div>
      `,
    });

    return NextResponse.json({ message: "Jika email terdaftar, link telah dikirim." });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server saat mengirim email" },
      { status: 500 }
    );
  }
}
