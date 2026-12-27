import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { mapMidtransStatus, verifyMidtransSignature } from "@/lib/midtrans";
import { fulfillPaidOrder } from "@/lib/order-fulfill";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
    }

    const orderId = String(body.order_id || "");
    const statusCode = String(body.status_code || "");
    const grossAmount = String(body.gross_amount || "");
    const signatureKey = String(body.signature_key || "");
    const transactionStatus = String(body.transaction_status || "");
    const fraudStatus = body.fraud_status ? String(body.fraud_status) : undefined;
    const transactionId = body.transaction_id ? String(body.transaction_id) : null;
    const paymentType = body.payment_type ? String(body.payment_type) : null;

    if (!orderId || !statusCode || !grossAmount || !signatureKey) {
      return NextResponse.json({ error: "Parameter notifikasi tidak lengkap" }, { status: 400 });
    }

    const settings = await prisma.systemSetting.findUnique({ where: { id: "global" } });
    if (!settings?.midtransServerKey) {
      return NextResponse.json({ error: "Server Key belum diatur" }, { status: 500 });
    }

    const validSignature = verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      signatureKey,
      serverKey: settings.midtransServerKey,
    });

    if (!validSignature) {
      return NextResponse.json({ error: "Signature tidak valid" }, { status: 403 });
    }

    const order = await prisma.order.findUnique({
      where: { orderCode: orderId },
    });
    if (!order) {
      return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
    }

    const numericGross = Math.round(Number(grossAmount));
    if (numericGross !== order.amount) {
      return NextResponse.json({ error: "Nominal pembayaran tidak cocok" }, { status: 400 });
    }

    const nextStatus = mapMidtransStatus(transactionStatus, fraudStatus);
    if (nextStatus === "PAID") {
      await fulfillPaidOrder({
        orderId: order.id,
        transactionId,
        paymentType,
      });
    } else if (order.paymentStatus !== "PAID") {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: nextStatus,
          midtransTransactionId: transactionId || order.midtransTransactionId,
          midtransPaymentType: paymentType || order.midtransPaymentType,
        },
      });
    }

    return NextResponse.json({ received: true, status: nextStatus });
  } catch (error) {
    console.error("Midtrans notification error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
