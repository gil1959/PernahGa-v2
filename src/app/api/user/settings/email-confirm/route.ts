import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { attachSessionCookie, getUserFromSession, signSessionToken } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const rl = checkRateLimit(
      `email-change-confirm:${session.userId}:${getClientIp(req)}`,
      10,
      15 * 60 * 1000
    );
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

    const body = await req.json().catch(() => null);
    const newEmail =
      typeof body?.newEmail === "string" ? body.newEmail.trim().toLowerCase().slice(0, 140) : "";
    const code = typeof body?.code === "string" ? body.code.trim() : "";

    if (!newEmail || !code || code.length !== 6) {
      return NextResponse.json(
        { error: "Email baru dan kode OTP 6 digit wajib diisi." },
        { status: 400 }
      );
    }

    const latestOtp = await prisma.oTPCode.findFirst({
      where: {
        userId: session.userId,
        purpose: "EMAIL_CHANGE",
        targetEmail: newEmail,
        used: false,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!latestOtp || latestOtp.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Kode OTP tidak ditemukan atau sudah kedaluwarsa. Kirim ulang OTP." },
        { status: 400 }
      );
    }

    if (latestOtp.attempts >= 5) {
      await prisma.oTPCode.update({ where: { id: latestOtp.id }, data: { used: true } });
      return NextResponse.json(
        { error: "Terlalu banyak percobaan salah. Silakan minta kode OTP baru." },
        { status: 429 }
      );
    }

    if (latestOtp.code !== code) {
      await prisma.oTPCode.update({
        where: { id: latestOtp.id },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json({ error: "Kode OTP tidak sesuai." }, { status: 400 });
    }

    const emailInUse = await prisma.user.findUnique({
      where: { email: newEmail },
      select: { id: true },
    });
    if (emailInUse && emailInUse.id !== session.userId) {
      return NextResponse.json(
        { error: "Email tersebut sudah dipakai oleh akun lain." },
        { status: 409 }
      );
    }

    const [updatedUser] = await prisma.$transaction([
      prisma.user.update({
        where: { id: session.userId },
        data: { email: newEmail, emailVerified: true },
        select: { id: true, name: true, email: true, role: true },
      }),
      prisma.oTPCode.update({
        where: { id: latestOtp.id },
        data: { used: true },
      }),
    ]);

    const res = NextResponse.json({
      message: "Alamat email akun berhasil diperbarui.",
      email: updatedUser.email,
    });
    const newToken = signSessionToken({
      userId: updatedUser.id,
      role: updatedUser.role,
      email: updatedUser.email,
    });
    attachSessionCookie(res, newToken);
    return res;
  } catch (error) {
    console.error("Confirm email change error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
