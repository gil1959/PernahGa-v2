import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PackagePricingGrid from "@/components/PackagePricingGrid";
import PlayStoreFaq from "./PlayStoreFaq";
import { getActivePackages } from "@/lib/packages";
import prisma from "@/lib/prisma";
import { normalizeWhatsappNumber } from "@/lib/sanitize";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconCheck,
  IconCheckCircle,
  IconClock,
  IconFileText,
  IconGlobe,
  IconLock,
  IconMessageSquare,
  IconPalette,
  IconShield,
  IconSmartphone,
  IconUpload,
  IconZap,
} from "@/components/Icons";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://pernahga.com").replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "Jasa Upload Aplikasi ke Google Play Store Resmi & Cepat | PernahGa",
  description:
    "Layanan jasa upload dan publikasi aplikasi Android (file AAB) ke Google Play Store resmi dengan proses cepat 2 hingga 7 hari, bahkan hitungan menit, tanpa melalui Closed Testing maupun Internal Testing.",
  keywords: [
    "jasa upload aplikasi playstore",
    "jasa publish aplikasi android ke google play store",
    "jasa upload playstore tanpa closed testing",
    "jasa rilis aplikasi aab playstore indonesia",
    "jasa upload apk aab play store resmi",
    "jasa pembuatan privacy policy playstore",
  ],
  alternates: {
    canonical: `${SITE_URL}/layanan/upload-playstore`,
  },
  openGraph: {
    title: "Jasa Upload Aplikasi ke Google Play Store Resmi & Cepat | PernahGa",
    description:
      "Publikasikan aplikasi Android Anda ke Google Play Store tanpa Closed Testing maupun Internal Testing. Proses cepat 2 hingga 7 hari, bahkan dalam hitungan menit.",
    url: `${SITE_URL}/layanan/upload-playstore`,
    siteName: "PernahGa",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/favicon.png",
        width: 256,
        height: 256,
        alt: "PernahGa Jasa Upload Aplikasi Google Play Store",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jasa Upload Aplikasi ke Google Play Store Resmi & Cepat | PernahGa",
    description:
      "Publikasi aplikasi Android file AAB ke Google Play Store tanpa Closed Testing maupun Internal Testing, lengkap pilihan paket desain ikon, banner, screenshot, dan privacy policy.",
    images: ["/favicon.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const BENEFITS = [
  {
    code: "01",
    icon: IconZap,
    tint: "bg-sunburst/60",
    title: "Rilis Cepat 2 hingga 7 Hari, Bahkan Hitungan Menit",
    desc: "Publikasi langsung ke jalur produksi Google Play tanpa perlu melewati tahapan Closed Testing maupun Internal Testing yang menyita waktu berminggu.",
  },
  {
    code: "02",
    icon: IconShield,
    tint: "bg-mint-pop/40",
    title: "Akun Google Play Console Resmi & Terverifikasi",
    desc: "Anda tidak perlu membeli akun developer sendiri atau mengurus verifikasi identitas yang rumit. Aplikasi dirilis melalui konsol organisasi resmi yang terawat.",
  },
  {
    code: "03",
    icon: IconFileText,
    tint: "bg-lavender/60",
    title: "Audit Kepatuhan Kebijakan Sebelum Rilis",
    desc: "Tim kami memeriksa izin aplikasi, deklarasi keamanan data, dan metadata toko terlebih dahulu agar peluang lolos peninjauan Google jauh lebih tinggi.",
  },
  {
    code: "04",
    icon: IconPalette,
    tint: "bg-sky-wash",
    title: "Pilihan Paket Fleksibel Sesuai Kesiapan Aset",
    desc: "Sudah menyiapkan ikon, banner, dan privacy policy? Pilih paket Starter. Ingin terima beres cukup kirim file AAB? Pilih paket Lengkap Siap Rilis.",
  },
  {
    code: "05",
    icon: IconGlobe,
    tint: "bg-mint-pop/40",
    title: "Optimasi Halaman Toko & Tautan Privacy Policy",
    desc: "Penataan judul, deskripsi singkat, kategori aplikasi, dan halaman kebijakan privasi disusun sesuai standar optimasi pencarian Google Play Store.",
  },
  {
    code: "06",
    icon: IconLock,
    tint: "bg-sunburst/45",
    title: "Pantau Status Langsung di Dashboard Klien",
    desc: "Seluruh berkas AAB tersimpan privat, dan setiap tahapan mulai dari pemeriksaan berkas, tinjauan Google Play, hingga tautan aplikasi tayang dapat dipantau di dashboard Anda.",
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    icon: IconSmartphone,
    bg: "bg-sunburst",
    title: "Pilih Paket Publikasi",
    desc: "Tentukan paket sesuai kebutuhan Anda, apakah publikasi file AAB saja atau sekaligus pembuatan ikon, banner, screenshot, dan privacy policy.",
  },
  {
    num: "02",
    icon: IconZap,
    bg: "bg-mint-pop",
    title: "Selesaikan Pembayaran",
    desc: "Lakukan pembayaran menggunakan QRIS, Virtual Account, atau metode transfer lainnya untuk memproses pesanan secara otomatis.",
  },
  {
    num: "03",
    icon: IconUpload,
    bg: "bg-sky-wash",
    title: "Unggah File AAB & Aset",
    desc: "Lengkapi data aplikasi dan unggah file AAB pada formulir yang otomatis menyesuaikan cakupan paket pilihan Anda.",
  },
  {
    num: "04",
    icon: IconCheckCircle,
    bg: "bg-lavender",
    title: "Rilis Cepat di Play Store",
    desc: "Aplikasi diajukan langsung ke jalur produksi tanpa Closed Testing maupun Internal Testing, lalu tautan resmi muncul di dashboard Anda.",
  },
];

const PLAYSTORE_FAQS = [
  {
    q: "Apakah aplikasi harus melalui proses Closed Testing atau Internal Testing terlebih dahulu?",
    a: "Tidak perlu. Publikasi menggunakan jalur produksi akun konsol resmi yang telah terverifikasi sehingga aplikasi Anda tidak perlu menjalani Closed Testing 14 hari maupun Internal Testing. Proses tayang umumnya berlangsung 2 hingga 7 hari kerja, dan pada banyak aplikasi dapat tayang hanya dalam hitungan menit.",
  },
  {
    q: "Format berkas aplikasi apa yang harus saya siapkan?",
    a: "Google Play Store mewajibkan format Android App Bundle berekstensi .aab yang sudah ditandatangani (signed release bundle). Jika Anda masih memiliki kendala saat build AAB, tim kami siap memberi panduan teknis sebelum unggah.",
  },
  {
    q: "Apa perbedaan paket Starter dengan paket Lengkap Siap Rilis?",
    a: "Pada paket Starter, Anda wajib mengunggah seluruh aset pendukung seperti ikon 512x512, banner 1024x500, screenshot aplikasi, dan tautan Privacy Policy. Pada paket Lengkap Siap Rilis, Anda cukup mengirim file AAB dan informasi dasar aplikasi karena seluruh aset visual serta halaman Privacy Policy dibuatkan oleh tim PernahGa.",
  },
  {
    q: "Apakah aplikasi yang melanggar kebijakan Google Play bisa diunggah?",
    a: "Kami hanya memproses aplikasi legal yang mematuhi kebijakan developer Google Play, termasuk aplikasi bisnis UMKM, toko online, katalog produk, edukasi, organisasi, dan utilitas. Aplikasi perjudian, pinjaman ilegal, atau konten terlarang tidak dapat diproses.",
  },
  {
    q: "Apakah saya bisa mengubah berkas jika ada revisi setelah mengunggah?",
    a: "Ya. Selama status aplikasi di dashboard Anda masih pada tahap Pemeriksaan Berkas atau Perlu Perbaikan Berkas, Anda dapat mengganti file AAB, ikon, banner, screenshot, maupun deskripsi secara langsung dari halaman Upload Aplikasi.",
  },
];

export const dynamic = "force-dynamic";

export default async function UploadPlayStorePage() {
  const [packages, publishedApps] = await Promise.all([
    getActivePackages("PLAYSTORE_UPLOAD"),
    prisma.publishedApp
      .findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      })
      .catch(() => []),
  ]);

  let adminWhatsapp = "6281538724063";
  try {
    const settings = await prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: { adminWhatsapp: true },
    });
    adminWhatsapp = normalizeWhatsappNumber(settings?.adminWhatsapp);
  } catch {
    // fallback default number
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Jasa Upload Aplikasi Google Play Store",
            item: `${SITE_URL}/layanan/upload-playstore`,
          },
        ],
      },
      {
        "@type": "Service",
        name: "Jasa Upload Aplikasi ke Google Play Store PernahGa",
        description:
          "Layanan publikasi aplikasi Android file AAB ke Google Play Store secara resmi, proses cepat 2 hingga 7 hari bahkan hitungan menit tanpa Closed Testing maupun Internal Testing.",
        provider: {
          "@type": "Organization",
          name: "PernahGa",
          url: SITE_URL,
        },
        areaServed: {
          "@type": "Country",
          name: "Indonesia",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Paket Jasa Upload Google Play Store",
          itemListElement: packages
            .filter((p) => !p.isCustomPrice && p.price > 0)
            .map((p) => ({
              "@type": "Offer",
              name: p.name,
              description: p.description,
              price: p.price,
              priceCurrency: "IDR",
              availability: "https://schema.org/InStock",
              url: `${SITE_URL}/layanan/upload-playstore#paket`,
            })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: PLAYSTORE_FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  const waConsultHref = `https://wa.me/${adminWhatsapp}?text=${encodeURIComponent(
    "Halo PernahGa, saya ingin berkonsultasi mengenai Jasa Upload Aplikasi ke Google Play Store."
  )}`;

  return (
    <>
      <Navbar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="w-full pt-[72px] bg-background min-h-screen overflow-x-clip">
        {/* 1. HERO SECTION */}
        <section className="hero-3d w-full bg-sky-wash border-b border-carbon px-margin-sm lg:px-margin py-space-xl lg:py-space-2xl">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 min-w-0">
              <nav
                aria-label="Breadcrumb"
                className="font-label-sm text-label-sm text-on-primary-fixed/80 mb-4 flex items-center gap-2"
              >
                <Link href="/" className="hover:text-carbon">
                  Beranda
                </Link>
                <span>/</span>
                <span className="text-carbon font-bold">Jasa Upload Play Store</span>
              </nav>

              <h1 className="font-display-lg text-[42px] leading-[1.02] sm:text-[54px] lg:text-[64px] text-carbon uppercase tracking-[-0.02em] mb-5">
                Jasa Upload Aplikasi Android ke Google Play Store Resmi
              </h1>

              <p className="font-body-lg text-body-md md:text-body-lg text-on-primary-fixed/85 max-w-[56ch] mb-7 leading-relaxed">
                Rilis aplikasi bisnis, UMKM, maupun proyek Anda langsung ke jalur produksi Google
                Play Store dalam 2 hingga 7 hari, bahkan hitungan menit, tanpa melalui proses
                Closed Testing maupun Internal Testing.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mb-6">
                <a
                  href="#paket"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-md shadow-[4px_4px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors"
                >
                  <span>Pilih Paket Publikasi</span>
                  <IconArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={waConsultHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-carbon bg-paper-white text-carbon font-label-lg text-label-md hover:bg-soft-mist transition-colors"
                >
                  <IconMessageSquare className="w-4 h-4 text-primary" />
                  <span>Konsultasi Aplikasi via WhatsApp</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-label-sm text-label-sm text-on-primary-fixed/85">
                <span className="inline-flex items-center gap-1.5">
                  <IconZap className="w-4 h-4 text-primary shrink-0" />
                  <span>Cepat 2 hingga 7 Hari (Bahkan Hitungan Menit)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconShield className="w-4 h-4 text-primary shrink-0" />
                  <span>Tanpa Closed Testing &amp; Internal Testing</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconCheckCircle className="w-4 h-4 text-primary shrink-0" />
                  <span>Play Console Resmi Terverifikasi</span>
                </span>
              </div>
            </div>

            {/* Product Specific Checklist Specimen */}
            <div className="lg:col-span-5 min-w-0">
              <div className="bg-paper-white border-2 border-carbon rounded-[28px] shadow-[6px_6px_0px_#000000] overflow-hidden">
                <div className="px-6 py-4 bg-mint-pop/40 border-b border-carbon flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-label-md text-label-md text-carbon font-bold">
                    <IconSmartphone className="w-4 h-4 text-carbon" />
                    <span>Jalur Produksi Google Play Store</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-paper-white border border-carbon text-xs font-bold text-carbon">
                    File AAB
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div className="p-3.5 rounded-2xl bg-sunburst/35 border border-carbon flex items-start gap-3">
                    <IconClock className="w-5 h-5 text-carbon shrink-0 mt-0.5" />
                    <div>
                      <p className="font-label-md text-sm text-carbon font-bold">
                        Tanpa Closed Testing &amp; Internal Testing
                      </p>
                      <p className="text-xs text-carbon/85 mt-0.5 leading-relaxed">
                        Rilis langsung ke publik dalam 2 hingga 7 hari kerja, bahkan hitungan
                        menit untuk aplikasi yang memenuhi standar kebijakan Google Play.
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-2.5 text-sm text-carbon">
                    <li className="flex items-start gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>Ikon aplikasi 512x512 px (wajib atau dibuatkan tim)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>Banner Feature Graphic 1024x500 px dan rangkaian screenshot</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>Halaman Privacy Policy HTTPS siap lolos verifikasi Google</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>Deklarasi Data Safety, rating konten, dan optimasi listing toko</span>
                    </li>
                  </ul>

                  <div className="pt-3 border-t border-carbon/15 flex items-center justify-between text-xs text-on-surface-variant">
                    <span>Pengajuan langsung jalur produksi</span>
                    <span className="font-bold text-carbon">Pantau Progres di Dashboard</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. KEUNTUNGAN LAYANAN */}
        <section className="w-full bg-paper-white border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-10">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-3">
                Keuntungan publikasi aplikasi bersama PernahGa
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-[62ch]">
                Setiap tahapan disiapkan secara teliti agar aplikasi Anda segera tayang di Google
                Play Store tanpa hambatan pengujian tertutup dan meminimalkan risiko penolakan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-carbon rounded-[24px] overflow-hidden bg-background">
              {BENEFITS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.code}
                    className={`p-6 lg:p-7 border-carbon/15 ${
                      idx < 3 ? "lg:border-b" : ""
                    } ${idx % 3 !== 2 ? "lg:border-r" : ""} border-b md:border-b lg:last:border-b-0`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span
                        className={`w-10 h-10 rounded-xl border border-carbon ${item.tint} text-carbon flex items-center justify-center shrink-0`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="font-label-sm text-label-sm text-primary font-bold tabular-nums">
                        {item.code}
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
                      {item.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {item.desc}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. ALUR KERJA */}
        <section className="w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight">
                Empat langkah hingga aplikasi tayang
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                Formulir pengisian aset otomatis menyesuaikan paket yang Anda beli sehingga tidak
                ada kolom yang membingungkan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WORKFLOW_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="border border-carbon rounded-[24px] p-6 bg-paper-white flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <span
                          className={`w-11 h-11 rounded-xl ${step.bg} border border-carbon flex items-center justify-center text-carbon shrink-0`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="font-display-lg text-[36px] leading-none text-carbon tabular-nums">
                          {step.num}
                        </span>
                      </div>
                      <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
                        {step.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. PAKET DINAMIS PLAY STORE */}
        <section
          id="paket"
          className="scroll-mt-[72px] w-full bg-paper-white border-b border-carbon py-space-2xl px-margin-sm lg:px-margin"
        >
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-10">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-2">
                Pilih paket jasa upload Google Play Store
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Sesuaikan paket dengan kesiapan aset visual dan kebijakan privasi aplikasi Anda.
              </p>
            </div>

            <PackagePricingGrid
              initialPackages={packages}
              category="PLAYSTORE_UPLOAD"
              cardSurface="background"
            />
          </div>
        </section>

        {/* 5. PORTOFOLIO APLIKASI TERPUBLIKASI & MITRA KERJA SAMA */}
        <section
          id="mitra-aplikasi"
          className="scroll-mt-[72px] w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-2">
                  Aplikasi Terpublikasi &amp; Mitra Kerja Sama
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Daftar aplikasi Android milik mitra bisnis dan pengembang yang telah berhasil
                  dipublikasikan secara resmi melalui layanan PernahGa. Klik kartu aplikasi untuk
                  meninjau langsung halaman resminya.
                </p>
              </div>
              {publishedApps.length > 0 && (
                <span className="px-4 py-1.5 rounded-full border border-carbon bg-mint-pop/40 font-label-sm text-xs font-bold text-carbon self-start md:self-auto">
                  {publishedApps.length} Aplikasi Terpublikasi
                </span>
              )}
            </div>

            {publishedApps.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {publishedApps.map((app) => (
                  <a
                    key={app.id}
                    href={app.playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-paper-white border border-carbon rounded-[22px] p-5 flex items-center gap-4 hover:shadow-[4px_4px_0px_#000000] hover:-translate-y-0.5 transition-all"
                  >
                    <div className="w-16 h-16 rounded-2xl border border-carbon/25 bg-surface-container-low overflow-hidden flex items-center justify-center shrink-0">
                      <img
                        src={app.logoUrl}
                        alt={`Logo aplikasi ${app.name}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-headline-sm text-base text-carbon truncate group-hover:text-primary transition-colors">
                        {app.name}
                      </h3>
                      {app.category && (
                        <p className="text-xs text-on-surface-variant truncate mt-0.5">
                          {app.category}
                        </p>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-primary mt-2">
                        <span>Buka Aplikasi</span>
                        <IconArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="bg-paper-white border border-carbon rounded-[24px] p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div>
                  <h3 className="font-headline-sm text-lg text-carbon mb-1">
                    Daftar Mitra Aplikasi Sedang Diperbarui
                  </h3>
                  <p className="font-body-sm text-sm text-on-surface-variant max-w-[60ch]">
                    Portofolio resmi aplikasi yang telah tayang bersama PernahGa akan segera
                    ditampilkan pada bagian ini. Anda dapat menghubungi tim kami untuk referensi
                    aplikasi terbaru.
                  </p>
                </div>
                <a
                  href={waConsultHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-sm font-bold hover:bg-primary hover:border-primary transition-colors"
                >
                  <IconMessageSquare className="w-4 h-4" />
                  <span>Minta Referensi Mitra</span>
                </a>
              </div>
            )}
          </div>
        </section>

        {/* 6. FAQ PLAY STORE */}
        <section
          id="faq-playstore"
          className="scroll-mt-[72px] w-full bg-paper-white border-b border-carbon py-space-2xl px-margin-sm lg:px-margin"
        >
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-2">
                Pertanyaan seputar upload Google Play Store
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Jawaban lengkap mengenai kecepatan rilis tanpa Closed Testing, syarat file AAB,
                pembuatan aset toko, dan kebijakan Google Play.
              </p>
            </div>
            <PlayStoreFaq items={PLAYSTORE_FAQS} />
          </div>
        </section>

        {/* 7. CTA PENUTUP */}
        <section className="w-full bg-lavender px-margin-sm lg:px-margin py-space-2xl">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-[50px] md:leading-[1.06] text-carbon uppercase tracking-tight mb-4">
              Siap merilis aplikasi Android Anda ke jutaan pengguna?
            </h2>
            <p className="font-body-lg text-body-md md:text-body-lg text-on-secondary-fixed/85 max-w-2xl mx-auto mb-8">
              Pilih paket publikasi sekarang atau diskusikan kesiapan file AAB aplikasi Anda
              bersama tim teknis PernahGa.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <a
                href="#paket"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-md shadow-[4px_4px_0px_#55db9c] hover:bg-primary hover:border-primary transition-colors"
              >
                <span>Pilih Paket Sekarang</span>
                <IconArrowRight className="w-4 h-4" />
              </a>
              <a
                href={waConsultHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-carbon bg-paper-white text-carbon font-label-lg text-label-md hover:bg-soft-mist transition-colors"
              >
                <IconMessageSquare className="w-4 h-4 text-primary" />
                <span>Tanya Tim via WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
