import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { saveValidatedUpload } from "@/lib/upload";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const rl = checkRateLimit(`avatar:${session.userId}:${getClientIp(req)}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json({ error: "Berkas gambar tidak valid" }, { status: 400 });
    }

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Pilih foto profil terlebih dahulu" }, { status: 400 });
    }

    const saved = await saveValidatedUpload(file, "IMAGE", "avatars");
    const filename = saved.relativePath.split("/").pop();
    const avatarUrl = `/api/media/avatars/${filename}`;

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: { avatarUrl },
      select: { id: true, name: true, email: true, phone: true, avatarUrl: true },
    });

    return NextResponse.json({
      message: "Foto profil berhasil diperbarui",
      avatarUrl,
      user,
    });
  } catch (error) {
    console.error("Avatar upload error:", error);
    const msg = error instanceof Error ? error.message : "Gagal mengunggah foto profil";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
