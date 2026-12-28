import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true,
        role: true,
        emailVerified: true,
        business: {
          select: {
            id: true,
            name: true,
            plan: true,
            waCsUnlocked: true,
            igContentUnlocked: true,
            customWebUnlocked: true,
            waCredits: true,
            waCreditsMax: true,
            igCredits: true,
            igCreditsMax: true,
            onboardingCompleted: true,
            workspaceLocked: true,
          },
        },
      },
    });

    if (!user) return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Get user settings error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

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

    const existingBusiness = await prisma.business.findUnique({
      where: { userId: session.userId },
      select: { id: true },
    });

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name,
        phone: phone || null,
        business: businessName
          ? existingBusiness
            ? { update: { name: businessName } }
            : { create: { name: businessName, plan: "FREE" } }
          : undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true,
        role: true,
        emailVerified: true,
        business: {
          select: {
            id: true,
            name: true,
            plan: true,
            waCsUnlocked: true,
            igContentUnlocked: true,
            customWebUnlocked: true,
            waCredits: true,
            waCreditsMax: true,
            igCredits: true,
            igCreditsMax: true,
            onboardingCompleted: true,
            workspaceLocked: true,
          },
        },
      },
    });

    return NextResponse.json({ message: "Profil berhasil diperbarui", user });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
