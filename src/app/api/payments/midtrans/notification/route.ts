import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { mapMidtransStatus, verifyMidtransSignature } from "@/lib/midtrans";
import type { Plan } from "@prisma/client";

function inferPlanFromSlug(slug: string, name: string): Plan | null {
  const key = `${slug} ${name}`.toLowerCase();
  if (key.includes("enterprise")) return "ENTERPRISE";
  if (key.includes("pro")) return "PRO";
  if (key.includes("starter")) return "STARTER";
  return null;
}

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
      return NextResponse.json({ error: "Midtrans Server Key belum diatur" }, { status: 500 });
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
      include: { servicePackage: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
    }

    const numericGross = Math.round(Number(grossAmount));
    if (numericGross !== order.amount) {
      return NextResponse.json({ error: "Nominal pembayaran tidak cocok" }, { status: 400 });
    }

    const nextStatus = mapMidtransStatus(transactionStatus, fraudStatus);
    const wasAlreadyPaid = order.paymentStatus === "PAID";

    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: wasAlreadyPaid ? "PAID" : nextStatus,
        midtransTransactionId: transactionId || order.midtransTransactionId,
        midtransPaymentType: paymentType || order.midtransPaymentType,
        paidAt: nextStatus === "PAID" && !order.paidAt ? new Date() : order.paidAt,
      },
    });

    if (nextStatus === "PAID" && !wasAlreadyPaid && order.userId) {
      const business = await prisma.business.findUnique({ where: { userId: order.userId } });
      if (business) {
        const nextPlan =
          order.category === "SUBSCRIPTION"
            ? inferPlanFromSlug(order.servicePackage.slug, order.packageName)
            : null;

        await prisma.$transaction([
          prisma.invoice.create({
            data: {
              businessId: business.id,
              amount: order.amount,
              description: `Pembayaran ${order.packageName} (${order.orderCode})`,
              status: "PAID",
              dueDate: new Date(),
            },
          }),
          ...(nextPlan
            ? [
                prisma.business.update({
                  where: { id: business.id },
                  data: { plan: nextPlan },
                }),
              ]
            : []),
        ]);
      }
    }

    return NextResponse.json({ received: true, status: nextStatus });
  } catch (error) {
    console.error("Midtrans notification error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
