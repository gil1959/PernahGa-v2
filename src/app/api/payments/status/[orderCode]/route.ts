import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { attachSessionCookie, getUserFromSession, signSessionToken } from "@/lib/auth";
import {
  buildWhatsappUrl,
  fetchMidtransTransactionStatus,
  mapMidtransStatus,
} from "@/lib/midtrans";
import { fulfillPaidOrder } from "@/lib/order-fulfill";
import { formatRupiah } from "@/lib/sanitize";

export async function GET(
  req: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    const { orderCode } = await context.params;
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token") || "";
    const session = await getUserFromSession();

    const order = await prisma.order.findUnique({
      where: { orderCode },
      include: {
        user: { select: { id: true, email: true, role: true, name: true } },
        servicePackage: true,
        playStoreSubmission: { select: { id: true, status: true, appName: true } },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
    }

    const authorized =
      (token && token === order.accessToken) ||
      session?.role === "ADMIN" ||
      (session?.userId && session.userId === order.userId);

    if (!authorized) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    const settings = await prisma.systemSetting.findUnique({ where: { id: "global" } });

    let currentStatus = order.paymentStatus;
    if (currentStatus === "PENDING" && settings?.midtransServerKey) {
      const midtransStatus = await fetchMidtransTransactionStatus(
        order.orderCode,
        settings.midtransServerKey,
        Boolean(settings.midtransIsProduction)
      ).catch(() => null);

      if (midtransStatus?.transaction_status) {
        const mapped = mapMidtransStatus(
          midtransStatus.transaction_status,
          midtransStatus.fraud_status
        );
        if (mapped === "PAID") {
          currentStatus = "PAID";
          await fulfillPaidOrder({
            orderId: order.id,
            transactionId: midtransStatus.transaction_id,
            paymentType: midtransStatus.payment_type,
          });
        } else if (mapped !== currentStatus) {
          currentStatus = mapped;
          await prisma.order.update({
            where: { id: order.id },
            data: {
              paymentStatus: mapped,
              midtransTransactionId:
                midtransStatus.transaction_id || order.midtransTransactionId,
              midtransPaymentType:
                midtransStatus.payment_type || order.midtransPaymentType,
            },
          });
        }
      }
    } else if (currentStatus === "PAID") {
      await fulfillPaidOrder({ orderId: order.id });
    }

    const waMessage =
      `Halo PernahGa, pembayaran paket saya sudah berhasil. Mohon segera diproses.\n\n` +
      `Kode Pesanan: ${order.orderCode}\n` +
      `Paket: ${order.packageName}\n` +
      `Nominal: ${formatRupiah(order.amount)}\n` +
      `Nama: ${order.customerName}\n` +
      `Email: ${order.customerEmail}\n` +
      `WhatsApp: ${order.customerPhone}`;

    const whatsappUrl = buildWhatsappUrl(settings?.adminWhatsapp, waMessage);
    const playStoreFormUrl =
      order.category === "PLAYSTORE_UPLOAD"
        ? `/layanan/upload-playstore/order/${order.orderCode}?token=${order.accessToken}`
        : null;
    const dashboardUrl =
      order.category === "PLAYSTORE_UPLOAD"
        ? `/dashboard/user/playstore-uploads?welcomeOrder=${order.orderCode}&token=${order.accessToken}`
        : `/dashboard/user?welcomeOrder=${order.orderCode}&token=${order.accessToken}`;

    const response = NextResponse.json({
      orderCode: order.orderCode,
      packageName: order.packageName,
      category: order.category,
      amount: order.amount,
      paymentStatus: currentStatus,
      paidAt: order.paidAt,
      customerEmail: order.customerEmail,
      autoAccountCreated: order.autoAccountCreated,
      defaultPassword: order.autoAccountCreated ? order.defaultPasswordHint : null,
      whatsappUrl,
      playStoreFormUrl,
      dashboardUrl,
      hasSubmission: Boolean(order.playStoreSubmission),
      userRole: order.user?.role || "USER",
    });

    // Automatically log in the user once payment is confirmed PAID
    if (currentStatus === "PAID" && order.user && !session) {
      const jwtToken = signSessionToken({
        userId: order.user.id,
        role: order.user.role,
        email: order.user.email,
      });
      attachSessionCookie(response, jwtToken);
    }

    return response;
  } catch (error) {
    console.error("Order status check error:", error);
    return NextResponse.json({ error: "Gagal memeriksa status pesanan" }, { status: 500 });
  }
}
