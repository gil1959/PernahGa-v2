import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { canUserEditPlayStoreAssets, getPlayStoreStatusMeta } from "@/lib/playstore-status";

export async function GET() {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const orders = await prisma.order.findMany({
      where: {
        userId: session.userId,
        category: "PLAYSTORE_UPLOAD",
        paymentStatus: "PAID",
      },
      orderBy: { createdAt: "desc" },
      include: {
        servicePackage: {
          select: {
            id: true,
            name: true,
            includesIcon: true,
            includesFeatureGraphic: true,
            includesScreenshots: true,
            includesPrivacyPolicy: true,
            includesStoreListing: true,
          },
        },
        playStoreSubmission: true,
      },
    });

    const formatted = orders.map((order) => {
      const status = order.playStoreSubmission?.status ?? "WAITING_ASSETS";
      const meta = getPlayStoreStatusMeta(status);
      return {
        id: order.id,
        orderCode: order.orderCode,
        accessToken: order.accessToken,
        packageName: order.packageName,
        amount: order.amount,
        paidAt: order.paidAt,
        createdAt: order.createdAt,
        autoAccountCreated: order.autoAccountCreated,
        defaultPassword: order.defaultPasswordHint,
        servicePackage: order.servicePackage,
        status,
        statusLabel: meta.label,
        statusShortLabel: meta.shortLabel,
        statusToneClass: meta.toneClass,
        canEdit: canUserEditPlayStoreAssets(status),
        editUrl: `/layanan/upload-playstore/order/${order.orderCode}?token=${order.accessToken}`,
        submission: order.playStoreSubmission
          ? {
              id: order.playStoreSubmission.id,
              appName: order.playStoreSubmission.appName,
              packageIdName: order.playStoreSubmission.packageIdName,
              appCategory: order.playStoreSubmission.appCategory,
              aabOriginalName: order.playStoreSubmission.aabOriginalName,
              playStoreUrl: order.playStoreSubmission.playStoreUrl,
              adminNotes: order.playStoreSubmission.adminNotes,
              updatedAt: order.playStoreSubmission.updatedAt,
            }
          : null,
      };
    });

    return NextResponse.json({ orders: formatted });
  } catch (error) {
    console.error("Get user playstore orders error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar unggahan aplikasi" }, { status: 500 });
  }
}
