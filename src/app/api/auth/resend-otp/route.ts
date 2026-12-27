import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import nodemailer from "nodemailer";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { isValidEmail, normalizeEmail } from "@/lib/sanitize";

function generateOTP(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`resend-otp:ip:${ip}`, 5, 10 * 60 * 1000);
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSec);
    }

    const body = await req.json().catch(() => null);
    const email = normalizeEmail(typeof body?.email === "string" ? body.email : "");
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Format email tidak valid" }, { status: 400 });
    }

    const emailLimit = checkRateLimit(`resend-otp:email:${email}`, 3, 10 * 60 * 1000);
    if (!emailLimit.allowed) {
      return rateLimitResponse(emailLimit.retryAfterSec);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.emailVerified) {
      return NextResponse.json({
        message: "Jika akun belum terverifikasi, kode OTP terbaru telah dikirim.",
      });
    }

    const sysSettings = await prisma.systemSetting.findUnique({ where: { id: "global" } });
    if (!sysSettings?.smtpEnabled || !sysSettings?.smtpHost) {
      return NextResponse.json(
        { error: "Fitur email dinonaktifkan oleh sistem" },
        { status: 400 }
      );
    }

    await prisma.oTPCode.deleteMany({
      where: { userId: user.id, purpose: "EMAIL_VERIFY" },
    });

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

    const fromHeader = sysSettings.smtpFrom || '"PernahGa" <noreply@pernahga.com>';
    await transporter.sendMail({
      from: fromHeader,
      to: email,
      subject: "Kirim Ulang: Kode Verifikasi Akun PernahGa",
      html: `
        <div style="font-family: Arial, sans-serif; max-w-md; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #333; text-align: center;">Verifikasi Akun PernahGa</h2>
          <p>Halo <strong>${user.name}</strong>,</p>
          <p>Berikut adalah kode 6 digit terbaru untuk memverifikasi akun Anda:</p>
          <div style="text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #0060aa; padding: 10px 20px; border: 2px dashed #0060aa; border-radius: 8px;">${otp}</span>
          </div>
          <p style="color: #666; font-size: 14px;">Kode ini berlaku selama 15 menit.</p>
        </div>
      `,
    });

    return NextResponse.json({
      message: "Jika akun belum terverifikasi, kode OTP terbaru telah dikirim.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server saat mengirim email" },
      { status: 500 }
    );
  }
}
