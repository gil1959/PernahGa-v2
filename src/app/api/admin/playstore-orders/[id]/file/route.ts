import path from "path";
import { readFile } from "fs/promises";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { resolveStoredFilePath } from "@/lib/upload";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const kind = searchParams.get("kind") || "";

    const submission = await prisma.playStoreSubmission.findFirst({
      where: { OR: [{ id }, { orderId: id }] },
    });

    if (!submission) {
      return NextResponse.json({ error: "Data submission tidak ditemukan" }, { status: 404 });
    }

    let relativePath: string | null = null;
    let downloadName = "download.bin";

    if (kind === "aab") {
      relativePath = submission.aabFilePath;
      downloadName = submission.aabOriginalName || "app-release.aab";
    } else if (kind === "icon") {
      relativePath = submission.iconFilePath;
      downloadName = `icon${path.extname(relativePath || ".png")}`;
    } else if (kind === "featureGraphic") {
      relativePath = submission.featureGraphicPath;
      downloadName = `feature-graphic${path.extname(relativePath || ".png")}`;
    } else if (kind.startsWith("screenshot_")) {
      const idx = parseInt(kind.replace("screenshot_", ""), 10);
      const list = submission.screenshotPathsJson
        ? (JSON.parse(submission.screenshotPathsJson) as string[])
        : [];
      if (Number.isInteger(idx) && idx >= 0 && idx < list.length) {
        relativePath = list[idx];
        downloadName = `screenshot-${idx + 1}${path.extname(relativePath || ".png")}`;
      }
    }

    if (!relativePath) {
      return NextResponse.json({ error: "Berkas tidak ditemukan" }, { status: 404 });
    }

    const fullPath = resolveStoredFilePath(relativePath);
    if (!fullPath) {
      return NextResponse.json({ error: "Jalur berkas tidak valid" }, { status: 400 });
    }

    const fileBuffer = await readFile(fullPath).catch(() => null);
    if (!fileBuffer) {
      return NextResponse.json({ error: "Berkas fisik tidak ditemukan di server" }, { status: 404 });
    }

    const safeFileName = downloadName.replace(/[^a-zA-Z0-9._-]/g, "_");
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Admin download Play Store asset error:", error);
    return NextResponse.json({ error: "Gagal mengunduh berkas" }, { status: 500 });
  }
}
