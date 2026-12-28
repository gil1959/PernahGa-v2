import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { generateSocialPostViaHermes } from "@/lib/hermes-bridge";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await context.params;
    const business = await prisma.business.findUnique({ where: { userId: session.userId } });
    if (!business) return NextResponse.json({ error: "Workspace tidak ditemukan." }, { status: 404 });

    const plan = await prisma.socialContentPlan.findFirst({
      where: { id, businessId: business.id },
    });
    if (!plan) return NextResponse.json({ error: "Jadwal konten tidak ditemukan." }, { status: 404 });

    const body = await req.json().catch(() => null);
    if (body?.action === "preview_generate") {
      const preview = await generateSocialPostViaHermes({
        businessId: business.id,
        topicPrompt: plan.topicPrompt,
        photoCount: plan.photoCount,
        imageQuality: plan.imageQuality === "HD_POSTER" ? "HD_POSTER" : "STANDARD",
        captionLength:
          plan.captionLength === "SHORT"
            ? "SHORT"
            : plan.captionLength === "LONG"
            ? "LONG"
            : "MEDIUM",
        captionExample: plan.captionExample,
        styleReference: plan.styleReference,
      });
      return NextResponse.json({ preview });
    }

    const nextStatus =
      body?.status === "PAUSED" ? "PAUSED" : body?.status === "ACTIVE" ? "ACTIVE" : plan.status;

    const updated = await prisma.socialContentPlan.update({
      where: { id: plan.id },
      data: { status: nextStatus },
    });

    return NextResponse.json({ plan: updated });
  } catch (error) {
    console.error("Update IG content plan error:", error);
    return NextResponse.json({ error: "Gagal memperbarui jadwal konten." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await context.params;
    const business = await prisma.business.findUnique({ where: { userId: session.userId } });
    if (!business) return NextResponse.json({ error: "Workspace tidak ditemukan." }, { status: 404 });

    const plan = await prisma.socialContentPlan.findFirst({
      where: { id, businessId: business.id },
    });
    if (!plan) return NextResponse.json({ error: "Jadwal konten tidak ditemukan." }, { status: 404 });

    await prisma.socialContentPlan.delete({ where: { id: plan.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete IG content plan error:", error);
    return NextResponse.json({ error: "Gagal menghapus jadwal konten." }, { status: 500 });
  }
}
