import prisma from "@/lib/prisma";
import type { PackageCategory } from "@prisma/client";

export type PublicServicePackage = {
  id: string;
  slug: string;
  category: "SUBSCRIPTION" | "PLAYSTORE_UPLOAD";
  name: string;
  badge: string | null;
  description: string;
  price: number;
  isCustomPrice: boolean;
  billingCycle: string;
  features: string[];
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
  includesIcon: boolean;
  includesFeatureGraphic: boolean;
  includesScreenshots: boolean;
  includesPrivacyPolicy: boolean;
  includesStoreListing: boolean;
  unlocksWaCs: boolean;
  unlocksIgContent: boolean;
  unlocksCustomWeb: boolean;
  waCreditQuota: number;
  igCreditQuota: number;
};

export const DEFAULT_PACKAGES: Omit<PublicServicePackage, "id">[] = [
  {
    slug: "starter",
    category: "SUBSCRIPTION",
    name: "Starter",
    badge: "Solopreneur",
    description:
      "Untuk pelaku usaha perorangan yang mulai mengotomasi layanan chat pelanggan.",
    price: 150000,
    isCustomPrice: false,
    billingCycle: "per bulan",
    features: [
      "Hingga 1.000 percakapan per bulan",
      "1 Nomor WhatsApp Bisnis",
      "Publikasi otomatis konten teks IG",
      "Mode Human Takeover dasar",
    ],
    isPopular: false,
    isActive: true,
    sortOrder: 1,
    includesIcon: false,
    includesFeatureGraphic: false,
    includesScreenshots: false,
    includesPrivacyPolicy: false,
    includesStoreListing: false,
    unlocksWaCs: true,
    unlocksIgContent: false,
    unlocksCustomWeb: false,
    waCreditQuota: 1000,
    igCreditQuota: 0,
  },
  {
    slug: "pro",
    category: "SUBSCRIPTION",
    name: "Pro",
    badge: "Paling Populer",
    description:
      "Ideal bagi toko dan brand berkembang yang membutuhkan tim otomatis lengkap.",
    price: 350000,
    isCustomPrice: false,
    billingCycle: "per bulan",
    features: [
      "2.500 kredit percakapan WhatsApp AI",
      "WhatsApp AI CS dan Instagram Auto Post",
      "45 kredit generate foto & carousel feed",
      "Workspace terenkripsi + upload SOP bisnis",
      "Prioritas respon AI di bawah 1 detik",
    ],
    isPopular: true,
    isActive: true,
    sortOrder: 2,
    includesIcon: false,
    includesFeatureGraphic: false,
    includesScreenshots: false,
    includesPrivacyPolicy: false,
    includesStoreListing: false,
    unlocksWaCs: true,
    unlocksIgContent: true,
    unlocksCustomWeb: false,
    waCreditQuota: 2500,
    igCreditQuota: 45,
  },
  {
    slug: "enterprise",
    category: "SUBSCRIPTION",
    name: "Enterprise",
    badge: "Custom",
    description:
      "Untuk volume tinggi, multi cabang, dan integrasi alur bisnis kompleks.",
    price: 0,
    isCustomPrice: true,
    billingCycle: "sesuai kebutuhan",
    features: [
      "Kuota percakapan & konten skala enterprise",
      "Multi nomor WhatsApp dan multi akun IG",
      "Integrasi API CRM dan ERP khusus",
      "Dedicated Account Manager dan SLA 99.9%",
    ],
    isPopular: false,
    isActive: true,
    sortOrder: 3,
    includesIcon: false,
    includesFeatureGraphic: false,
    includesScreenshots: false,
    includesPrivacyPolicy: false,
    includesStoreListing: false,
    unlocksWaCs: true,
    unlocksIgContent: true,
    unlocksCustomWeb: true,
    waCreditQuota: 10000,
    igCreditQuota: 150,
  },
  {
    slug: "playstore-starter",
    category: "PLAYSTORE_UPLOAD",
    name: "Starter Publikasi",
    badge: "File Siap Rilis",
    description:
      "Cocok untuk developer yang sudah menyiapkan file AAB, ikon, banner, screenshot, dan tautan privacy policy sendiri.",
    price: 199000,
    isCustomPrice: false,
    billingCycle: "sekali bayar",
    features: [
      "Publikasi aplikasi Android (file AAB) ke Google Play Store",
      "Pengecekan dasar kepatuhan kebijakan Google Play",
      "Pendampingan sampai status tinjauan selesai",
      "Laporan tautan aplikasi setelah tayang",
    ],
    isPopular: false,
    isActive: true,
    sortOrder: 1,
    includesIcon: false,
    includesFeatureGraphic: false,
    includesScreenshots: false,
    includesPrivacyPolicy: false,
    includesStoreListing: false,
    unlocksWaCs: false,
    unlocksIgContent: false,
    unlocksCustomWeb: false,
    waCreditQuota: 0,
    igCreditQuota: 0,
  },
  {
    slug: "playstore-lengkap",
    category: "PLAYSTORE_UPLOAD",
    name: "Lengkap Siap Rilis",
    badge: "Paling Diminati",
    description:
      "Terima beres cukup kirim file AAB Anda. Tim kami menyiapkan ikon aplikasi, banner promosi, screenshot, dan halaman privacy policy.",
    price: 449000,
    isCustomPrice: false,
    billingCycle: "sekali bayar",
    features: [
      "Publikasi file AAB resmi ke Google Play Store",
      "Pembuatan ikon aplikasi dan banner feature graphic",
      "Pembuatan rangkaian screenshot promosi toko",
      "Pembuatan halaman Privacy Policy resmi siap verifikasi",
      "Optimasi judul dan deskripsi toko (ASO dasar)",
    ],
    isPopular: true,
    isActive: true,
    sortOrder: 2,
    includesIcon: true,
    includesFeatureGraphic: true,
    includesScreenshots: true,
    includesPrivacyPolicy: true,
    includesStoreListing: true,
    unlocksWaCs: false,
    unlocksIgContent: false,
    unlocksCustomWeb: false,
    waCreditQuota: 0,
    igCreditQuota: 0,
  },
  {
    slug: "playstore-bisnis",
    category: "PLAYSTORE_UPLOAD",
    name: "Prioritas Bisnis",
    badge: "Prioritas",
    description:
      "Publikasi prioritas lengkap seluruh aset visual, privacy policy, konsultasi penolakan review, dan 2 kali pembaruan versi gratis.",
    price: 699000,
    isCustomPrice: false,
    billingCycle: "sekali bayar",
    features: [
      "Seluruh fasilitas paket Lengkap Siap Rilis",
      "Pengerjaan antrean prioritas dan audit kebijakan mendalam",
      "Gratis 2 kali unggah pembaruan versi aplikasi",
      "Konsultasi langsung via WhatsApp bersama tim teknis",
    ],
    isPopular: false,
    isActive: true,
    sortOrder: 3,
    includesIcon: true,
    includesFeatureGraphic: true,
    includesScreenshots: true,
    includesPrivacyPolicy: true,
    includesStoreListing: true,
    unlocksWaCs: false,
    unlocksIgContent: false,
    unlocksCustomWeb: false,
    waCreditQuota: 0,
    igCreditQuota: 0,
  },
];

export function parseFeaturesJson(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((v) => String(v)).filter(Boolean);
    }
  } catch {
    // fallback line-by-line
  }
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function ensureDefaultPackages(): Promise<void> {
  const count = await prisma.servicePackage.count();
  if (count > 0) return;

  for (const pkg of DEFAULT_PACKAGES) {
    await prisma.servicePackage.upsert({
      where: { slug: pkg.slug },
      update: {},
      create: {
        slug: pkg.slug,
        category: pkg.category as PackageCategory,
        name: pkg.name,
        badge: pkg.badge,
        description: pkg.description,
        price: pkg.price,
        isCustomPrice: pkg.isCustomPrice,
        billingCycle: pkg.billingCycle,
        featuresJson: JSON.stringify(pkg.features),
        isPopular: pkg.isPopular,
        isActive: pkg.isActive,
        sortOrder: pkg.sortOrder,
        includesIcon: pkg.includesIcon,
        includesFeatureGraphic: pkg.includesFeatureGraphic,
        includesScreenshots: pkg.includesScreenshots,
        includesPrivacyPolicy: pkg.includesPrivacyPolicy,
        includesStoreListing: pkg.includesStoreListing,
        unlocksWaCs: pkg.unlocksWaCs,
        unlocksIgContent: pkg.unlocksIgContent,
        unlocksCustomWeb: pkg.unlocksCustomWeb,
        waCreditQuota: pkg.waCreditQuota,
        igCreditQuota: pkg.igCreditQuota,
      },
    });
  }
}

export async function getActivePackages(
  category: "SUBSCRIPTION" | "PLAYSTORE_UPLOAD"
): Promise<PublicServicePackage[]> {
  try {
    await ensureDefaultPackages();
    const rows = await prisma.servicePackage.findMany({
      where: { category, isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      category: row.category,
      name: row.name,
      badge: row.badge,
      description: row.description,
      price: row.price,
      isCustomPrice: row.isCustomPrice,
      billingCycle: row.billingCycle,
      features: parseFeaturesJson(row.featuresJson),
      isPopular: row.isPopular,
      isActive: row.isActive,
      sortOrder: row.sortOrder,
      includesIcon: row.includesIcon,
      includesFeatureGraphic: row.includesFeatureGraphic,
      includesScreenshots: row.includesScreenshots,
      includesPrivacyPolicy: row.includesPrivacyPolicy,
      includesStoreListing: row.includesStoreListing,
      unlocksWaCs: row.unlocksWaCs,
      unlocksIgContent: row.unlocksIgContent,
      unlocksCustomWeb: row.unlocksCustomWeb,
      waCreditQuota: row.waCreditQuota,
      igCreditQuota: row.igCreditQuota,
    }));
  } catch {
    return DEFAULT_PACKAGES.filter((p) => p.category === category).map((p) => ({
      ...p,
      id: `default_${p.slug}`,
    }));
  }
}
