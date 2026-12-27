import path from "path";
import { readFile } from "fs/promises";
import { NextResponse } from "next/server";
import { resolveStoredFilePath } from "@/lib/upload";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
      return NextResponse.json({ error: "Nama berkas tidak valid" }, { status: 400 });
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType = MIME_BY_EXT[ext];
    if (!contentType) {
      return NextResponse.json({ error: "Format tidak didukung" }, { status: 400 });
    }

    const fullPath = resolveStoredFilePath(`blog/${filename}`);
    if (!fullPath) {
      return NextResponse.json({ error: "Jalur tidak valid" }, { status: 400 });
    }

    const buffer = await readFile(fullPath).catch(() => null);
    if (!buffer) {
      return NextResponse.json({ error: "Gambar tidak ditemukan" }, { status: 404 });
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Gagal memuat gambar" }, { status: 500 });
  }
}
