import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import {
  buildWhatsappUrl,
  fetchMidtransTransactionStatus,
  mapMidtransStatus,
} from "@/lib/midtrans";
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
        if (mapped !== currentStatus) {
          currentStatus = mapped;
          await prisma.order.update({
            where: { id: order.id },
            data: {
              paymentStatus: mapped,
              midtransTransactionId:
                midtransStatus.transaction_id || order.midtransTransactionId,
              midtransPaymentType:
                midtransStatus.payment_type || order.midtransPaymentType,
              paidAt: mapped === "PAID" && !order.paidAt ? new Date() : order.paidAt,
            },
          });
        }
      }
    }

    const waMessage =
      `Halo Admin PernahGa, pembayaran saya sudah berhasil. Mohon segera diproses.\n\n` +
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

    return NextResponse.json({
      orderCode: order.orderCode,
      packageName: order.packageName,
      category: order.category,
      amount: order.amount,
      paymentStatus: currentStatus,
      paidAt: order.paidAt,
      whatsappUrl,
      playStoreFormUrl,
      hasSubmission: Boolean(order.playStoreSubmission),
    });
  } catch (error) {
    console.error("Order status check error:", error);
    return NextResponse.json({ error: "Gagal memeriksa status pesanan" }, { status: 500 });
  }
}
