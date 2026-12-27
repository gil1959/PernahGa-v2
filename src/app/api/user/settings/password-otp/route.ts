import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { sendSystemEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const rl = checkRateLimit(
      `password-change-otp:${session.userId}:${getClientIp(req)}`,
      5,
      15 * 60 * 1000
    );
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, name: true, email: true },
    });
    if (!user) {
      return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
    }

    const code = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.oTPCode.updateMany({
      where: { userId: user.id, purpose: "PASSWORD_CHANGE", used: false },
      data: { used: true },
    });

    await prisma.oTPCode.create({
      data: {
        userId: user.id,
        code,
        purpose: "PASSWORD_CHANGE",
        targetEmail: user.email,
        expiresAt,
      },
    });

    await sendSystemEmail({
      to: user.email,
      subject: "Kode OTP Perubahan Password Akun PernahGa",
      html: `
        <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 28px; border: 1px solid #0E0F12; border-radius: 20px; background: #ffffff; color: #0E0F12;">
          <h2 style="margin: 0 0 12px; font-size: 20px;">Verifikasi Perubahan Password</h2>
          <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6;">
            Halo <strong>${user.name}</strong>, masukkan kode OTP berikut untuk mengonfirmasi penggantian password akun PernahGa Anda:
          </p>
          <div style="font-size: 30px; font-weight: 800; letter-spacing: 6px; text-align: center; padding: 16px; background: #FFF2B2; border: 1px solid #0E0F12; border-radius: 14px; margin-bottom: 18px;">
            ${code}
          </div>
          <p style="margin: 0; font-size: 12px; color: #525866;">
            Kode berlaku selama 10 menit. Jangan berikan kode ini kepada siapa pun.
          </p>
        </div>
      `,
    });

    return NextResponse.json({
      message: `Kode OTP keamanan telah dikirim ke ${user.email}.`,
    });
  } catch (error) {
    console.error("Send password change OTP error:", error);
    const msg = error instanceof Error ? error.message : "Gagal mengirim kode OTP.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
