import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`reset-confirm:ip:${ip}`, 10, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSec);
    }

    const body = await req.json().catch(() => null);
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

    if (!token || token.length < 32) {
      return NextResponse.json({ error: "Token tidak valid" }, { status: 400 });
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json(
        { error: "Password baru minimal 8 karakter" },
        { status: 400 }
      );
    }

    const resetEntry = await prisma.oTPCode.findFirst({
      where: { code: token, purpose: "PASSWORD_RESET", used: false },
    });

    if (!resetEntry) {
      return NextResponse.json(
        { error: "Token tidak valid atau sudah digunakan" },
        { status: 400 }
      );
    }

    if (resetEntry.expiresAt < new Date()) {
      await prisma.oTPCode.delete({ where: { id: resetEntry.id } });
      return NextResponse.json({ error: "Token sudah kedaluwarsa" }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetEntry.userId },
        data: { passwordHash },
      }),
      prisma.oTPCode.delete({
        where: { id: resetEntry.id },
      }),
    ]);

    return NextResponse.json({ message: "Password berhasil diubah" });
  } catch (error) {
    console.error("Confirm Reset Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
