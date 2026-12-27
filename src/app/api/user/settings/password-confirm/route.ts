import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const rl = checkRateLimit(
      `password-change-confirm:${session.userId}:${getClientIp(req)}`,
      10,
      15 * 60 * 1000
    );
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

    const body = await req.json().catch(() => null);
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

    if (!code || code.length !== 6) {
      return NextResponse.json({ error: "Kode OTP 6 digit wajib diisi." }, { status: 400 });
    }
    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json(
        { error: "Password baru minimal 8 karakter." },
        { status: 400 }
      );
    }

    const latestOtp = await prisma.oTPCode.findFirst({
      where: {
        userId: session.userId,
        purpose: "PASSWORD_CHANGE",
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

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: session.userId },
        data: { passwordHash },
      }),
      prisma.oTPCode.update({
        where: { id: latestOtp.id },
        data: { used: true },
      }),
      prisma.order.updateMany({
        where: { userId: session.userId, defaultPasswordHint: { not: null } },
        data: { defaultPasswordHint: null },
      }),
    ]);

    return NextResponse.json({
      message: "Password berhasil diperbarui.",
    });
  } catch (error) {
    console.error("Confirm password change error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
