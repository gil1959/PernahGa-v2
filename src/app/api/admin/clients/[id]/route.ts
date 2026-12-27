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

    if (!name || !isValidEmail(email)) {
      return NextResponse.json({ error: "Nama atau email tidak valid" }, { status: 400 });
    }

    const updateData: {
      name: string;
      email: string;
      phone: string | null;
      role: Role;
      emailVerified: boolean;
      passwordHash?: string;
      business?: { update: { name: string; plan: Plan } };
    } = {
      name,
      email,
      phone,
      role,
      emailVerified,
    };

    if (businessName) {
      updateData.business = {
        update: {
          name: businessName,
          plan,
        },
      };
    }

    if (password.trim() !== "") {
      if (password.length < 8) {
        return NextResponse.json(
          { error: "Password baru minimal 8 karakter" },
          { status: 400 }
        );
      }
      const salt = await bcrypt.genSalt(10);
      updateData.passwordHash = await bcrypt.hash(password, salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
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
