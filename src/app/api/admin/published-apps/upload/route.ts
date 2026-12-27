import { NextResponse } from "next/server";
import { getUserFromSession } from "@/lib/auth";
import { saveValidatedUpload } from "@/lib/upload";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json({ error: "Berkas tidak valid" }, { status: 400 });
    }

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Pilih file logo terlebih dahulu" }, { status: 400 });
    }

    const saved = await saveValidatedUpload(file, "IMAGE", "partners");
    const filename = saved.relativePath.split("/").pop();
    return NextResponse.json({
      url: `/api/media/partners/${filename}`,
      originalName: saved.originalName,
    });
  } catch (error) {
    console.error("Upload partner logo error:", error);
    const msg = error instanceof Error ? error.message : "Gagal mengunggah logo";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
