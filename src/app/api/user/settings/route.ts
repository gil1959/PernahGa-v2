import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 100) : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim().slice(0, 30) : "";
    const businessName =
      typeof body?.businessName === "string" ? body.businessName.trim().slice(0, 120) : "";

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Nama minimal 2 karakter" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name,
        phone: phone || null,
        business: businessName
          ? {
              update: { name: businessName },
            }
          : undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        emailVerified: true,
        business: true,
      },
    });

    return NextResponse.json({ message: "Profil berhasil diperbarui", user });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
