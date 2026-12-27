import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { isSafeHttpUrl } from "@/lib/sanitize";
import type { PlayStoreOrderStatus } from "@prisma/client";

const ALLOWED_STATUSES = new Set<PlayStoreOrderStatus>([
  "WAITING_ASSETS",
  "SUBMITTED",
  "IN_REVIEW",
  "PUBLISHED",
  "REVISION_NEEDED",
]);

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
    if (!body) {
      return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
    }

    const status = ALLOWED_STATUSES.has(body.status)
      ? (body.status as PlayStoreOrderStatus)
      : undefined;
    const adminNotes =
      typeof body.adminNotes === "string" ? body.adminNotes.trim().slice(0, 2000) : undefined;
    const playStoreUrl =
      typeof body.playStoreUrl === "string" && body.playStoreUrl.trim() !== ""
        ? body.playStoreUrl.trim().slice(0, 400)
        : null;

    if (playStoreUrl && !isSafeHttpUrl(playStoreUrl)) {
      return NextResponse.json(
        { error: "Tautan Google Play Store harus berupa URL valid (https://...)." },
        { status: 400 }
      );
    }

    const submission = await prisma.playStoreSubmission.findFirst({
      where: { OR: [{ id }, { orderId: id }] },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Submission aset belum diisi oleh klien." },
        { status: 404 }
      );
    }

    const updated = await prisma.playStoreSubmission.update({
      where: { id: submission.id },
      data: {
        ...(status ? { status } : {}),
        ...(adminNotes !== undefined ? { adminNotes } : {}),
        playStoreUrl,
      },
    });

    return NextResponse.json({ submission: updated });
  } catch (error) {
    console.error("Admin update Play Store submission error:", error);
    return NextResponse.json({ error: "Gagal memperbarui status submission" }, { status: 500 });
  }
}
