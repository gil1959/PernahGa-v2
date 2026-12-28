import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { isValidEmail, normalizeEmail } from "@/lib/sanitize";
import type { Plan, Role } from "@prisma/client";

const VALID_ROLES = new Set<Role>(["USER", "ADMIN"]);
const VALID_PLANS = new Set<Plan>(["FREE", "STARTER", "PRO", "ENTERPRISE"]);

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getUserFromSession();
    if (!sessionUser || sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 100) : "";
    const email = normalizeEmail(typeof body?.email === "string" ? body.email : "");
    const password = typeof body?.password === "string" ? body.password : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim().slice(0, 30) : null;
    const role = VALID_ROLES.has(body?.role) ? (body.role as Role) : "USER";
    const businessName =
      typeof body?.businessName === "string" ? body.businessName.trim().slice(0, 120) : "";
    const plan = VALID_PLANS.has(body?.plan) ? (body.plan as Plan) : "FREE";
    const emailVerified = Boolean(body?.emailVerified);

    const waCsUnlocked =
      typeof body?.waCsUnlocked === "boolean" ? body.waCsUnlocked : undefined;
    const igContentUnlocked =
      typeof body?.igContentUnlocked === "boolean" ? body.igContentUnlocked : undefined;
    const customWebUnlocked =
      typeof body?.customWebUnlocked === "boolean" ? body.customWebUnlocked : undefined;
    const waCredits =
      body?.waCredits !== undefined
        ? Math.max(0, Math.round(Number(body.waCredits) || 0))
        : undefined;
    const waCreditsMax =
      body?.waCreditsMax !== undefined
        ? Math.max(0, Math.round(Number(body.waCreditsMax) || 0))
        : undefined;
    const igCredits =
      body?.igCredits !== undefined
        ? Math.max(0, Math.round(Number(body.igCredits) || 0))
        : undefined;
    const igCreditsMax =
      body?.igCreditsMax !== undefined
        ? Math.max(0, Math.round(Number(body.igCreditsMax) || 0))
        : undefined;

    if (!name || !isValidEmail(email)) {
      return NextResponse.json({ error: "Nama atau email tidak valid" }, { status: 400 });
    }

    const existingBusiness = await prisma.business.findUnique({
      where: { userId: id },
      select: { id: true, waCreditsMax: true, igCreditsMax: true },
    });

    const businessPayload = {
      name: businessName || `Bisnis ${name}`,
      plan,
      ...(waCsUnlocked !== undefined ? { waCsUnlocked } : {}),
      ...(igContentUnlocked !== undefined ? { igContentUnlocked } : {}),
      ...(customWebUnlocked !== undefined ? { customWebUnlocked } : {}),
      ...(waCredits !== undefined ? { waCredits } : {}),
      ...(waCreditsMax !== undefined
        ? { waCreditsMax: Math.max(waCreditsMax, waCredits ?? 0) }
        : waCredits !== undefined
        ? { waCreditsMax: Math.max(existingBusiness?.waCreditsMax ?? 0, waCredits) }
        : {}),
      ...(igCredits !== undefined ? { igCredits } : {}),
      ...(igCreditsMax !== undefined
        ? { igCreditsMax: Math.max(igCreditsMax, igCredits ?? 0) }
        : igCredits !== undefined
        ? { igCreditsMax: Math.max(existingBusiness?.igCreditsMax ?? 0, igCredits) }
        : {}),
    };

    let passwordHash: string | undefined;
    if (password.trim() !== "") {
      if (password.length < 8) {
        return NextResponse.json(
          { error: "Password baru minimal 8 karakter" },
          { status: 400 }
        );
      }
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(password, salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        role,
        emailVerified,
        ...(passwordHash ? { passwordHash } : {}),
        business: existingBusiness
          ? { update: businessPayload }
          : { create: businessPayload },
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        emailVerified: true,
        createdAt: true,
        business: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Update client error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getUserFromSession();
    if (!sessionUser || sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (id === sessionUser.userId) {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun admin yang sedang digunakan" },
        { status: 400 }
      );
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete client error:", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}
