import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const limit = checkRateLimit(`web-ticket:${session.userId}`, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitResponse(limit.retryAfterSec);
    }

    const body = await req.json().catch(() => null);
    const title = typeof body?.title === "string" ? body.title.trim().slice(0, 140) : "";
    const description =
      typeof body?.description === "string" ? body.description.trim().slice(0, 4000) : "";

    if (!title || title.length < 3 || !description || description.length < 10) {
      return NextResponse.json(
        { error: "Judul minimal 3 karakter dan deskripsi minimal 10 karakter" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { business: true },
    });
    if (!user || !user.business) {
      return NextResponse.json({ error: "Bisnis tidak ditemukan" }, { status: 404 });
    }

    const ticket = await prisma.webTicket.create({
      data: {
        businessId: user.business.id,
        title,
        description,
      },
    });

    return NextResponse.json({ message: "Tiket berhasil dibuat", ticket });
  } catch (error) {
    console.error("Create web ticket error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
