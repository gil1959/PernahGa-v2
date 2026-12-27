import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { attachSessionCookie, signSessionToken } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { normalizeEmail } from "@/lib/sanitize";

const MAX_OTP_ATTEMPTS = 5;

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`verify:ip:${ip}`, 15, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSec);
    }

    const body = await req.json().catch(() => null);
    const email = normalizeEmail(typeof body?.email === "string" ? body.email : "");
    const otp = typeof body?.otp === "string" ? body.otp.trim() : "";

    if (!email || !/^\d{6}$/.test(otp)) {
      return NextResponse.json({ error: "Kode OTP tidak valid" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Kode OTP tidak valid atau sudah kedaluwarsa" }, { status: 400 });
    }

    const latestOtp = await prisma.oTPCode.findFirst({
      where: {
        userId: user.id,
        purpose: "EMAIL_VERIFY",
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!latestOtp) {
      return NextResponse.json(
        { error: "Kode OTP tidak valid atau sudah kedaluwarsa" },
        { status: 400 }
      );
    }

    if (latestOtp.code !== otp) {
      const nextAttempts = latestOtp.attempts + 1;
      await prisma.oTPCode.update({
        where: { id: latestOtp.id },
        data: {
          attempts: nextAttempts,
          used: nextAttempts >= MAX_OTP_ATTEMPTS,
        },
      });
      return NextResponse.json(
        {
          error:
            nextAttempts >= MAX_OTP_ATTEMPTS
              ? "Batas percobaan OTP terlampaui. Silakan kirim ulang kode baru."
              : "Kode OTP tidak sesuai.",
        },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.oTPCode.update({ where: { id: latestOtp.id }, data: { used: true } }),
      prisma.user.update({ where: { id: user.id }, data: { emailVerified: true } }),
    ]);

    const token = signSessionToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    const response = NextResponse.json({
      message: "Verifikasi berhasil",
      role: user.role,
    });
    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
