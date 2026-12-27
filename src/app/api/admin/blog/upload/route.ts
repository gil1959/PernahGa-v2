import path from "path";
import { NextResponse } from "next/server";
import { getUserFromSession } from "@/lib/auth";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { saveValidatedUpload } from "@/lib/upload";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limit = checkRateLimit(`blog-upload:${session.userId}`, 30, 10 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitResponse(limit.retryAfterSec);
    }

    const formData = await req.formData();
    const incoming = [
      ...formData.getAll("files"),
      ...formData.getAll("file"),
    ].filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (incoming.length === 0) {
      return NextResponse.json({ error: "Pilih minimal 1 berkas gambar (PNG, JPG, atau WebP)." }, { status: 400 });
    }
    if (incoming.length > 10) {
      return NextResponse.json({ error: "Maksimal 10 gambar dalam satu kali unggah." }, { status: 400 });
    }

    const uploaded: { url: string; originalName: string; size: number }[] = [];
    for (const file of incoming) {
      const saved = await saveValidatedUpload(file, "IMAGE", "blog");
      const filename = path.basename(saved.relativePath);
      uploaded.push({
        url: `/api/media/blog/${filename}`,
        originalName: saved.originalName,
        size: saved.size,
      });
    }

    return NextResponse.json({ images: uploaded });
  } catch (error) {
    console.error("Blog image upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengunggah gambar artikel." },
      { status: 400 }
    );
  }
}
