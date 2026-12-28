import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import {
  deleteIsolatedBusinessDocFile,
  encryptWorkspaceText,
  saveIsolatedBusinessDoc,
  syncHermesWorkspaceFiles,
} from "@/lib/workspace-vault";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let business = await prisma.business.findUnique({ where: { userId: session.userId } });
    if (!business) {
      const user = await prisma.user.findUnique({ where: { id: session.userId } });
      business = await prisma.business.create({
        data: { userId: session.userId, name: `Bisnis ${user?.name || "Saya"}`, plan: "FREE" },
      });
    }

    const existingCount = await prisma.businessDocument.count({
      where: { businessId: business.id },
    });
    if (existingCount >= 15) {
      return NextResponse.json(
        { error: "Maksimal 15 dokumen per workspace bisnis." },
        { status: 400 }
      );
    }

    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json({ error: "Form unggahan tidak valid." }, { status: 400 });
    }

    const files = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (files.length === 0) {
      const single = formData.get("file");
      if (single instanceof File && single.size > 0) files.push(single);
    }

    if (files.length === 0) {
      return NextResponse.json({ error: "Pilih dokumen terlebih dahulu." }, { status: 400 });
    }

    const createdDocs = [];
    for (const file of files.slice(0, Math.max(1, 15 - existingCount))) {
      const saved = await saveIsolatedBusinessDoc(business.id, file);
      const doc = await prisma.businessDocument.create({
        data: {
          businessId: business.id,
          originalName: saved.originalName,
          mimeType: saved.mimeType,
          fileSize: saved.size,
          filePath: saved.relativePath,
          extractedTextEnc: encryptWorkspaceText(saved.extractedText),
        },
        select: {
          id: true,
          originalName: true,
          mimeType: true,
          fileSize: true,
          createdAt: true,
        },
      });
      createdDocs.push(doc);
    }

    await syncHermesWorkspaceFiles(business.id);

    return NextResponse.json({
      message: `${createdDocs.length} dokumen berhasil diunggah ke workspace terenkripsi.`,
      documents: createdDocs,
    });
  } catch (error) {
    console.error("Upload workspace doc error:", error);
    const msg = error instanceof Error ? error.message : "Gagal mengunggah dokumen.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const docId = searchParams.get("id") || "";
    if (!docId) return NextResponse.json({ error: "ID dokumen tidak valid." }, { status: 400 });

    const business = await prisma.business.findUnique({ where: { userId: session.userId } });
    if (!business) return NextResponse.json({ error: "Workspace tidak ditemukan." }, { status: 404 });

    const doc = await prisma.businessDocument.findFirst({
      where: { id: docId, businessId: business.id },
    });
    if (!doc) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    await deleteIsolatedBusinessDocFile(business.id, doc.filePath);
    await prisma.businessDocument.delete({ where: { id: doc.id } });
    await syncHermesWorkspaceFiles(business.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete workspace doc error:", error);
    return NextResponse.json({ error: "Gagal menghapus dokumen." }, { status: 500 });
  }
}
