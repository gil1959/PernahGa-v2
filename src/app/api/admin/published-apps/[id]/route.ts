import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";

function isValidHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });

    const data: Record<string, unknown> = {};
    if (typeof body.name === "string" && body.name.trim()) {
      data.name = body.name.trim().slice(0, 100);
    }
    if (typeof body.category === "string") {
      data.category = body.category.trim().slice(0, 60) || null;
    }
    if (typeof body.logoUrl === "string" && body.logoUrl.trim()) {
      data.logoUrl = body.logoUrl.trim().slice(0, 500);
    }
    if (typeof body.playStoreUrl === "string" && body.playStoreUrl.trim()) {
      const url = body.playStoreUrl.trim().slice(0, 500);
      if (!isValidHttpUrl(url)) {
        return NextResponse.json({ error: "Tautan URL tidak valid" }, { status: 400 });
      }
      data.playStoreUrl = url;
    }
    if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
      data.sortOrder = Number(body.sortOrder);
    }
    if (typeof body.isActive === "boolean") {
      data.isActive = body.isActive;
    }

    const updated = await prisma.publishedApp.update({
      where: { id },
      data,
    });

    return NextResponse.json({ app: updated });
  } catch (error) {
    console.error("Admin update published app error:", error);
    return NextResponse.json({ error: "Gagal memperbarui aplikasi" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await prisma.publishedApp.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin delete published app error:", error);
    return NextResponse.json({ error: "Gagal menghapus aplikasi" }, { status: 500 });
  }
}
