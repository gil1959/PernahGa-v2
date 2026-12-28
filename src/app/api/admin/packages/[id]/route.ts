import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { parseFeaturesJson } from "@/lib/packages";
import type { PackageCategory } from "@prisma/client";

export async function PUT(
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

    const existing = await prisma.servicePackage.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Paket tidak ditemukan" }, { status: 404 });
    }

    const category: PackageCategory =
      body.category === "PLAYSTORE_UPLOAD" ? "PLAYSTORE_UPLOAD" : "SUBSCRIPTION";
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : existing.name;
    const badge =
      typeof body.badge === "string" && body.badge.trim()
        ? body.badge.trim().slice(0, 40)
        : null;
    const description =
      typeof body.description === "string"
        ? body.description.trim().slice(0, 600)
        : existing.description;
    const isCustomPrice = Boolean(body.isCustomPrice);
    const price = isCustomPrice ? 0 : Math.max(0, Math.round(Number(body.price) || 0));
    const billingCycle =
      typeof body.billingCycle === "string" && body.billingCycle.trim()
        ? body.billingCycle.trim().slice(0, 40)
        : existing.billingCycle;

    const features: string[] = Array.isArray(body.features)
      ? body.features.map((f: unknown) => String(f).trim()).filter(Boolean)
      : typeof body.featuresText === "string"
      ? body.featuresText
          .split("\n")
          .map((l: string) => l.trim())
          .filter(Boolean)
      : parseFeaturesJson(existing.featuresJson);

    if (!isCustomPrice && price < 1000) {
      return NextResponse.json(
        { error: "Harga paket minimal Rp1.000 kecuali ditandai sebagai harga kustom." },
        { status: 400 }
      );
    }

    const updated = await prisma.servicePackage.update({
      where: { id },
      data: {
        category,
        name,
        badge,
        description,
        price,
        isCustomPrice,
        billingCycle,
        featuresJson: JSON.stringify(features),
        isPopular: Boolean(body.isPopular),
        isActive: body.isActive !== false,
        sortOrder: Number.isFinite(Number(body.sortOrder))
          ? Number(body.sortOrder)
          : existing.sortOrder,
        includesIcon: category === "PLAYSTORE_UPLOAD" ? Boolean(body.includesIcon) : false,
        includesFeatureGraphic:
          category === "PLAYSTORE_UPLOAD" ? Boolean(body.includesFeatureGraphic) : false,
        includesScreenshots:
          category === "PLAYSTORE_UPLOAD" ? Boolean(body.includesScreenshots) : false,
        includesPrivacyPolicy:
          category === "PLAYSTORE_UPLOAD" ? Boolean(body.includesPrivacyPolicy) : false,
        includesStoreListing:
          category === "PLAYSTORE_UPLOAD" ? Boolean(body.includesStoreListing) : false,
        unlocksWaCs: category === "SUBSCRIPTION" ? Boolean(body.unlocksWaCs) : false,
        unlocksIgContent: category === "SUBSCRIPTION" ? Boolean(body.unlocksIgContent) : false,
        unlocksCustomWeb: category === "SUBSCRIPTION" ? Boolean(body.unlocksCustomWeb) : false,
        waCreditQuota:
          category === "SUBSCRIPTION"
            ? Math.max(0, Math.round(Number(body.waCreditQuota) || 0))
            : 0,
        igCreditQuota:
          category === "SUBSCRIPTION"
            ? Math.max(0, Math.round(Number(body.igCreditQuota) || 0))
            : 0,
      },
    });

    return NextResponse.json({
      package: { ...updated, features: parseFeaturesJson(updated.featuresJson) },
    });
  } catch (error) {
    console.error("Admin update package error:", error);
    return NextResponse.json({ error: "Gagal memperbarui paket" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const orderCount = await prisma.order.count({ where: { packageId: id } });
    if (orderCount > 0) {
      await prisma.servicePackage.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        success: true,
        archived: true,
        message: "Paket memiliki riwayat transaksi sehingga dinonaktifkan agar riwayat tetap aman.",
      });
    }

    await prisma.servicePackage.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin delete package error:", error);
    return NextResponse.json({ error: "Gagal menghapus paket" }, { status: 500 });
  }
}
