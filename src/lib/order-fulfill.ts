import prisma from "@/lib/prisma";
import type { Plan } from "@prisma/client";

export function generateDefaultPassword(rawName: string): string {
  const firstWord = rawName.trim().split(/\s+/)[0] || "";
  const cleanedFirst = firstWord.replace(/[^a-zA-Z0-9]/g, "");
  const cleanedAll = rawName.replace(/[^a-zA-Z0-9]/g, "");
  const base =
    cleanedFirst.length >= 4
      ? cleanedFirst.slice(0, 20)
      : cleanedAll.length >= 4
      ? cleanedAll.slice(0, 20)
      : cleanedAll
      ? `${cleanedAll}User`
      : "User";
  return `${base}123@`;
}

export function inferBusinessPlan(slug: string, packageName: string): Plan | null {
  const key = `${slug} ${packageName}`.toLowerCase();
  if (key.includes("enterprise")) return "ENTERPRISE";
  if (key.includes("pro")) return "PRO";
  if (key.includes("starter")) return "STARTER";
  return "STARTER";
}

export async function fulfillPaidOrder(params: {
  orderId: string;
  transactionId?: string | null;
  paymentType?: string | null;
}) {
  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: { servicePackage: true },
  });
  if (!order) return null;

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: "PAID",
      midtransTransactionId: params.transactionId || order.midtransTransactionId,
      midtransPaymentType: params.paymentType || order.midtransPaymentType,
      paidAt: order.paidAt || new Date(),
    },
    include: { servicePackage: true },
  });

  if (updatedOrder.userId) {
    let business = await prisma.business.findUnique({
      where: { userId: updatedOrder.userId },
    });
    if (!business) {
      business = await prisma.business.create({
        data: {
          userId: updatedOrder.userId,
          name: `Bisnis ${updatedOrder.customerName}`,
          plan: "FREE",
        },
      });
    }

    const invoiceDesc = `Pembayaran ${updatedOrder.packageName} (${updatedOrder.orderCode})`;
    const existingInvoice = await prisma.invoice.findFirst({
      where: {
        businessId: business.id,
        description: invoiceDesc,
      },
    });

    const nextPlan =
      updatedOrder.category === "SUBSCRIPTION"
        ? inferBusinessPlan(updatedOrder.servicePackage.slug, updatedOrder.packageName)
        : null;

    await prisma.$transaction([
      ...(!existingInvoice
        ? [
            prisma.invoice.create({
              data: {
                businessId: business.id,
                amount: updatedOrder.amount,
                description: invoiceDesc,
                status: "PAID",
                dueDate: new Date(),
              },
            }),
          ]
        : []),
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

  return updatedOrder;
}
