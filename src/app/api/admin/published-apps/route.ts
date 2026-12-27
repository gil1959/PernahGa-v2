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

export async function GET() {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const apps = await prisma.publishedApp.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ apps });
  } catch (error) {
    console.error("Admin get published apps error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar aplikasi" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 100) : "";
    const category =
      typeof body?.category === "string" && body.category.trim()
        ? body.category.trim().slice(0, 60)
        : null;
    const logoUrl = typeof body?.logoUrl === "string" ? body.logoUrl.trim().slice(0, 500) : "";
    const playStoreUrl =
      typeof body?.playStoreUrl === "string" ? body.playStoreUrl.trim().slice(0, 500) : "";
    const sortOrder = Number.isFinite(Number(body?.sortOrder)) ? Number(body.sortOrder) : 0;
    const isActive = body?.isActive !== false;

    if (!name || !logoUrl || !playStoreUrl) {
      return NextResponse.json(
        { error: "Nama aplikasi, logo, dan tautan aplikasi wajib diisi." },
        { status: 400 }
      );
    }

    if (!isValidHttpUrl(playStoreUrl)) {
      return NextResponse.json(
        { error: "Tautan aplikasi harus berupa URL http/https yang valid." },
        { status: 400 }
      );
    }

    const created = await prisma.publishedApp.create({
      data: {
        name,
        category,
        logoUrl,
        playStoreUrl,
        sortOrder,
        isActive,
      },
    });

    return NextResponse.json({ app: created });
  } catch (error) {
    console.error("Admin create published app error:", error);
    return NextResponse.json({ error: "Gagal menambahkan aplikasi" }, { status: 500 });
  }
}
