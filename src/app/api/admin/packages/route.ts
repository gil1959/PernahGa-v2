import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { ensureDefaultPackages, parseFeaturesJson } from "@/lib/packages";
import type { PackageCategory } from "@prisma/client";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function GET() {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureDefaultPackages();
    const rows = await prisma.servicePackage.findMany({
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json({
      packages: rows.map((r) => ({
        ...r,
        features: parseFeaturesJson(r.featuresJson),
      })),
    });
  } catch (error) {
    console.error("Admin get packages error:", error);
    return NextResponse.json({ error: "Gagal memuat paket" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Data paket tidak valid" }, { status: 400 });
    }

    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    const category: PackageCategory =
      body.category === "PLAYSTORE_UPLOAD" ? "PLAYSTORE_UPLOAD" : "SUBSCRIPTION";
    const badge = typeof body.badge === "string" && body.badge.trim() ? body.badge.trim().slice(0, 40) : null;
    const description =
      typeof body.description === "string" ? body.description.trim().slice(0, 600) : "";
    const isCustomPrice = Boolean(body.isCustomPrice);
    const price = isCustomPrice ? 0 : Math.max(0, Math.round(Number(body.price) || 0));
    const billingCycle =
      typeof body.billingCycle === "string" && body.billingCycle.trim()
        ? body.billingCycle.trim().slice(0, 40)
        : category === "PLAYSTORE_UPLOAD"
        ? "sekali bayar"
        : "per bulan";
    const features: string[] = Array.isArray(body.features)
      ? body.features.map((f: unknown) => String(f).trim()).filter(Boolean)
      : typeof body.featuresText === "string"
      ? body.featuresText
          .split("\n")
          .map((l: string) => l.trim())
          .filter(Boolean)
      : [];

    if (!name || !description) {
      return NextResponse.json(
        { error: "Nama dan deskripsi paket wajib diisi." },
        { status: 400 }
      );
    }
    if (!isCustomPrice && price < 1000) {
      return NextResponse.json(
        { error: "Harga paket minimal Rp1.000 kecuali ditandai sebagai harga kustom." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(typeof body.slug === "string" && body.slug.trim() ? body.slug : name) || `paket-${Date.now()}`;
    const existing = await prisma.servicePackage.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.servicePackage.create({
      data: {
        slug,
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
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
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
      package: { ...created, features: parseFeaturesJson(created.featuresJson) },
    });
  } catch (error) {
    console.error("Admin create package error:", error);
    return NextResponse.json({ error: "Gagal membuat paket" }, { status: 500 });
  }
}
