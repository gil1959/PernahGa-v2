import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { sendSystemEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const rl = checkRateLimit(
      `email-change-otp:${session.userId}:${getClientIp(req)}`,
      5,
      15 * 60 * 1000
    );
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

    const body = await req.json().catch(() => null);
    const newEmail =
      typeof body?.newEmail === "string" ? body.newEmail.trim().toLowerCase().slice(0, 140) : "";

    if (!newEmail || !EMAIL_RE.test(newEmail)) {
      return NextResponse.json({ error: "Format email baru tidak valid." }, { status: 400 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, name: true, email: true },
    });
    if (!currentUser) {
      return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
    }

    if (currentUser.email.toLowerCase() === newEmail) {
      return NextResponse.json(
        { error: "Email baru sama dengan email yang sedang digunakan." },
        { status: 400 }
      );
    }

    const emailInUse = await prisma.user.findUnique({
      where: { email: newEmail },
      select: { id: true },
    });
    if (emailInUse) {
      return NextResponse.json(
        { error: "Alamat email tersebut sudah terdaftar pada akun lain." },
        { status: 409 }
      );
    }

    const code = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.oTPCode.updateMany({
      where: { userId: currentUser.id, purpose: "EMAIL_CHANGE", used: false },
      data: { used: true },
    });

    await prisma.oTPCode.create({
      data: {
        userId: currentUser.id,
        code,
        purpose: "EMAIL_CHANGE",
        targetEmail: newEmail,
        expiresAt,
      },
    });

    await sendSystemEmail({
      to: newEmail,
      subject: "Kode OTP Perubahan Email Akun PernahGa",
      html: `
        <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 28px; border: 1px solid #0E0F12; border-radius: 20px; background: #ffffff; color: #0E0F12;">
          <h2 style="margin: 0 0 12px; font-size: 20px;">Verifikasi Email Baru Anda</h2>
          <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6;">
            Halo <strong>${currentUser.name}</strong>, kami menerima permintaan perubahan email akun PernahGa ke alamat ini. Masukkan kode OTP berikut untuk menyelesaikan verifikasi:
          </p>
          <div style="font-size: 30px; font-weight: 800; letter-spacing: 6px; text-align: center; padding: 16px; background: #E3F0FF; border: 1px solid #0E0F12; border-radius: 14px; margin-bottom: 18px;">
            ${code}
          </div>
          <p style="margin: 0; font-size: 12px; color: #525866;">
            Kode ini berlaku selama 10 menit. Abaikan email ini apabila Anda tidak mengajukan perubahan email.
          </p>
        </div>
      `,
    });

    return NextResponse.json({
      message: `Kode OTP telah dikirim ke ${newEmail}. Periksa kotak masuk atau folder spam Anda.`,
    });
  } catch (error) {
    console.error("Send email change OTP error:", error);
    const msg = error instanceof Error ? error.message : "Gagal mengirim kode OTP.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
