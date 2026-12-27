import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTrustedSiteUrl, getUserFromSession } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { createMidtransSnapTransaction } from "@/lib/midtrans";
import { isValidEmail, normalizeEmail } from "@/lib/sanitize";
import { ensureDefaultPackages } from "@/lib/packages";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`midtrans-create:ip:${ip}`, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitResponse(limit.retryAfterSec);
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Data pesanan tidak valid" }, { status: 400 });
    }

    const recaptchaToken =
      typeof body.recaptchaToken === "string" ? body.recaptchaToken : undefined;
    const captcha = await verifyRecaptchaToken(recaptchaToken, ip);
    if (!captcha.ok) {
      return NextResponse.json({ error: captcha.error }, { status: 400 });
    }

    const packageId = typeof body.packageId === "string" ? body.packageId.trim() : "";
    const customerName =
      typeof body.customerName === "string" ? body.customerName.trim().slice(0, 100) : "";
    const customerEmail = normalizeEmail(
      typeof body.customerEmail === "string" ? body.customerEmail : ""
    );
    const customerPhone =
      typeof body.customerPhone === "string" ? body.customerPhone.trim().slice(0, 30) : "";

    if (!packageId || !customerName || customerName.length < 2) {
      return NextResponse.json({ error: "Nama pemesan dan paket wajib diisi." }, { status: 400 });
    }
    if (!isValidEmail(customerEmail)) {
      return NextResponse.json({ error: "Format email pemesan tidak valid." }, { status: 400 });
    }
    if (!customerPhone || customerPhone.replace(/\D+/g, "").length < 8) {
      return NextResponse.json({ error: "Nomor WhatsApp aktif wajib diisi." }, { status: 400 });
    }

    await ensureDefaultPackages();
    const pkg = await prisma.servicePackage.findFirst({
      where: {
        OR: [{ id: packageId }, { slug: packageId.replace(/^default_/, "") }],
        isActive: true,
      },
    });

    if (!pkg) {
      return NextResponse.json({ error: "Paket layanan tidak ditemukan." }, { status: 404 });
    }
    if (pkg.isCustomPrice || pkg.price <= 0) {
      return NextResponse.json(
        { error: "Paket ini menggunakan harga kustom. Silakan hubungi tim kami via WhatsApp." },
        { status: 400 }
      );
    }

    const settings = await prisma.systemSetting.findUnique({ where: { id: "global" } });
    if (!settings?.midtransEnabled || !settings.midtransServerKey || !settings.midtransClientKey) {
      return NextResponse.json(
        {
          error:
            "Payment gateway Midtrans belum diaktifkan oleh Admin. Silakan hubungi Admin melalui WhatsApp.",
        },
        { status: 503 }
      );
    }

    const session = await getUserFromSession();
    const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    const orderCode = `PG${dateStamp}${suffix}`;
    const accessToken = crypto.randomBytes(24).toString("hex");

    const baseUrl = getTrustedSiteUrl(req);
    const finishUrl =
      pkg.category === "PLAYSTORE_UPLOAD"
        ? `${baseUrl}/layanan/upload-playstore/order/${orderCode}?token=${accessToken}`
        : `${baseUrl}/#harga`;

    const snap = await createMidtransSnapTransaction({
      serverKey: settings.midtransServerKey,
      isProduction: Boolean(settings.midtransIsProduction),
      orderCode,
      grossAmount: pkg.price,
      itemId: pkg.slug,
      itemName: pkg.name,
      customerName,
      customerEmail,
      customerPhone,
      finishUrl,
    });

    const order = await prisma.order.create({
      data: {
        orderCode,
        userId: session?.userId || null,
        customerName,
        customerEmail,
        customerPhone,
        packageId: pkg.id,
        packageName: pkg.name,
        category: pkg.category,
        amount: pkg.price,
        paymentStatus: "PENDING",
        midtransToken: snap.token,
        midtransRedirectUrl: snap.redirect_url || null,
        accessToken,
      },
    });

    return NextResponse.json({
      orderCode: order.orderCode,
      accessToken: order.accessToken,
      snapToken: snap.token,
      redirectUrl: snap.redirect_url,
      amount: order.amount,
      packageName: order.packageName,
      category: order.category,
    });
  } catch (error) {
    console.error("Midtrans create transaction error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Gagal memulai pembayaran Midtrans.",
      },
      { status: 500 }
    );
  }
}
