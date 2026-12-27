import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      where: { category: "PLAYSTORE_UPLOAD" },
      orderBy: { createdAt: "desc" },
      include: {
        servicePackage: true,
        playStoreSubmission: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    return NextResponse.json({
      orders: orders.map((order) => ({
        id: order.id,
        orderCode: order.orderCode,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        packageName: order.packageName,
        amount: order.amount,
        paymentStatus: order.paymentStatus,
        midtransPaymentType: order.midtransPaymentType,
        paidAt: order.paidAt,
        createdAt: order.createdAt,
        user: order.user,
        packageInclusions: {
          includesIcon: order.servicePackage.includesIcon,
          includesFeatureGraphic: order.servicePackage.includesFeatureGraphic,
          includesScreenshots: order.servicePackage.includesScreenshots,
          includesPrivacyPolicy: order.servicePackage.includesPrivacyPolicy,
          includesStoreListing: order.servicePackage.includesStoreListing,
        },
        submission: order.playStoreSubmission
          ? {
              ...order.playStoreSubmission,
              screenshotsCount: order.playStoreSubmission.screenshotPathsJson
                ? (JSON.parse(order.playStoreSubmission.screenshotPathsJson) as string[]).length
                : 0,
            }
          : null,
      })),
    });
  } catch (error) {
    console.error("Admin get Play Store orders error:", error);
    return NextResponse.json({ error: "Gagal memuat pesanan Play Store" }, { status: 500 });
  }
}
