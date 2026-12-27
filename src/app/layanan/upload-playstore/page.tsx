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
  title: "Jasa Upload Aplikasi ke Google Play Store Resmi & Terpercaya | PernahGa",
  description:
    "Layanan jasa upload dan publikasi aplikasi Android (file AAB) ke Google Play Store tanpa perlu akun developer sendiri. Tersedia paket lengkap pembuatan ikon, banner, screenshot, dan privacy policy dengan pembayaran aman Midtrans.",
  keywords: [
    "jasa upload aplikasi playstore",
    "jasa publish aplikasi android ke google play store",
    "jasa rilis aplikasi aab playstore indonesia",
    "jasa upload apk aab play store murah",
    "jasa pembuatan privacy policy playstore",
    "jasa upload play console resmi",
  ],
  alternates: {
    canonical: `${SITE_URL}/layanan/upload-playstore`,
  },
  openGraph: {
    title: "Jasa Upload Aplikasi ke Google Play Store Resmi | PernahGa",
    description:
      "Publikasikan aplikasi Android Anda ke Google Play Store dengan aman. Pilih paket mulai dari unggah AAB siap rilis hingga paket lengkap aset visual dan privacy policy.",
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
    title: "Jasa Upload Aplikasi ke Google Play Store Resmi | PernahGa",
    description:
      "Publikasi aplikasi Android file AAB ke Google Play Store, lengkap pilihan paket desain ikon, banner, screenshot, dan privacy policy.",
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
    icon: IconShield,
    tint: "bg-mint-pop/40",
    title: "Akun Google Play Console Resmi & Terverifikasi",
    desc: "Anda tidak perlu membeli akun developer luar negeri atau mengurus verifikasi identitas yang rumit. Aplikasi dirilis melalui konsol resmi yang terawat.",
  },
  {
    code: "02",
    icon: IconFileText,
    tint: "bg-sunburst/45",
    title: "Audit Kepatuhan Kebijakan Sebelum Rilis",
    desc: "Tim kami memeriksa izin aplikasi, deklarasi keamanan data, dan metadata toko terlebih dahulu agar peluang lolos peninjauan Google jauh lebih tinggi.",
  },
  {
    code: "03",
    icon: IconPalette,
    tint: "bg-lavender/60",
    title: "Pilihan Paket Fleksibel Sesuai Kesiapan Aset",
    desc: "Sudah punya ikon, banner, dan privacy policy sendiri? Pilih paket Starter. Ingin terima beres cukup kirim file AAB? Pilih paket Lengkap Siap Rilis.",
  },
  {
    code: "04",
    icon: IconGlobe,
    tint: "bg-sky-wash",
    title: "Optimasi Halaman Toko & Tautan Privacy Policy",
    desc: "Penataan judul, deskripsi singkat, kategori aplikasi, dan halaman kebijakan privasi disusun sesuai standar optimasi pencarian Play Store.",
  },
  {
    code: "05",
    icon: IconLock,
    tint: "bg-mint-pop/40",
    title: "Penyimpanan Berkas AAB Terlindungi",
    desc: "Seluruh berkas aplikasi dan aset visual yang Anda unggah setelah pembayaran disimpan pada direktori privat dan hanya diakses tim publikasi.",
  },
  {
    code: "06",
    icon: IconClock,
    tint: "bg-sunburst/45",
    title: "Pembaruan Status Transparan via WhatsApp",
    desc: "Setiap tahapan mulai dari pemeriksaan berkas, pengajuan ke Google Play, hingga aplikasi aktif tayang dilaporkan langsung kepada Anda.",
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    icon: IconSmartphone,
    bg: "bg-sunburst",
    title: "Pilih Paket Publikasi",
    desc: "Tentukan paket sesuai kebutuhan Anda, apakah hanya publikasi file AAB atau sekalian pembuatan ikon, banner, screenshot, dan privacy policy.",
  },
  {
    num: "02",
    icon: IconZap,
    bg: "bg-mint-pop",
    title: "Bayar Aman via Midtrans",
    desc: "Selesaikan pembayaran instan memakai QRIS, Virtual Account, atau metode resmi Midtrans lainnya tanpa proses konfirmasi manual yang lama.",
  },
  {
    num: "03",
    icon: IconUpload,
    bg: "bg-sky-wash",
    title: "Unggah File AAB & Aset",
    desc: "Setelah lunas, Anda langsung diarahkan ke formulir dinamis sesuai paket untuk mengunggah file AAB serta data aplikasi yang dibutuhkan.",
  },
  {
    num: "04",
    icon: IconCheckCircle,
    bg: "bg-lavender",
    title: "Review & Tayang di Play Store",
    desc: "Tim teknis kami memproses publikasi ke Google Play Console dan mengirimkan tautan aplikasi resmi begitu lolos peninjauan Google.",
  },
];

const PLAYSTORE_FAQS = [
  {
    q: "Format berkas aplikasi apa yang harus saya siapkan?",
    a: "Google Play Store mewajibkan format Android App Bundle berekstensi .aab yang sudah ditandatangani (signed release bundle). Jika Anda masih memiliki kendala saat build AAB, tim kami siap memberi panduan teknis sebelum unggah.",
  },
  {
    q: "Apa perbedaan paket Starter dengan paket Lengkap Siap Rilis?",
    a: "Pada paket Starter, Anda menyiapkan sendiri seluruh aset pendukung seperti ikon 512x512, banner 1024x500, screenshot aplikasi, dan tautan Privacy Policy. Pada paket Lengkap Siap Rilis, Anda cukup mengirim file AAB dan informasi dasar aplikasi karena seluruh aset visual serta halaman Privacy Policy dibuatkan oleh tim PernahGa.",
  },
  {
    q: "Berapa lama proses peninjauan aplikasi di Google Play Store?",
    a: "Pengajuan ke Google Play Console dilakukan maksimal 1 hari kerja setelah seluruh data dan berkas AAB kami terima lengkap. Durasi peninjauan dari pihak Google Play umumnya berkisar antara 2 hingga 7 hari kerja tergantung jenis aplikasi.",
  },
  {
    q: "Apakah aplikasi yang melanggar kebijakan Google Play bisa diunggah?",
    a: "Kami hanya memproses aplikasi legal yang mematuhi kebijakan developer Google Play, termasuk aplikasi bisnis UMKM, toko online, katalog produk, edukasi, organisasi, dan utilitas. Aplikasi perjudian, pinjaman ilegal, atau konten terlarang tidak dapat diproses.",
  },
  {
    q: "Bagaimana jika di kemudian hari saya ingin memperbarui versi aplikasi?",
    a: "Anda tetap dapat mengajukan unggah versi pembaruan (update AAB) melalui tim PernahGa kapan saja. Paket tertentu juga sudah mencakup kuota pembaruan versi tanpa biaya tambahan.",
  },
];

export const dynamic = "force-dynamic";

export default async function UploadPlayStorePage() {
  const packages = await getActivePackages("PLAYSTORE_UPLOAD");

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
          "Layanan publikasi aplikasi Android file AAB ke Google Play Store secara resmi dengan pilihan paket aset visual, ikon, banner, screenshot, dan privacy policy.",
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
    "Halo Admin PernahGa, saya ingin konsultasi mengenai Jasa Upload Aplikasi ke Google Play Store."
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
                Rilis aplikasi bisnis, UMKM, maupun proyek Anda ke Google Play Store tanpa perlu
                membeli akun Play Console sendiri. Pilih paket unggah file AAB saja atau paket
                lengkap sekaligus pembuatan ikon, banner, screenshot, dan privacy policy.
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
                  <IconShield className="w-4 h-4 text-primary shrink-0" />
                  <span>Play Console Terverifikasi</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconZap className="w-4 h-4 text-primary shrink-0" />
                  <span>Pembayaran Instan Midtrans</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconCheckCircle className="w-4 h-4 text-primary shrink-0" />
                  <span>Formulir Aset Dinamis Otomatis</span>
                </span>
              </div>
            </div>

            {/* Product-specific Checklist Specimen */}
            <div className="lg:col-span-5 min-w-0">
              <div className="bg-paper-white border-2 border-carbon rounded-[28px] shadow-[6px_6px_0px_#000000] overflow-hidden">
                <div className="px-6 py-4 bg-mint-pop/40 border-b border-carbon flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-label-md text-label-md text-carbon font-bold">
                    <IconSmartphone className="w-4 h-4 text-carbon" />
                    <span>Standar Rilis Google Play Store</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-paper-white border border-carbon text-xs font-bold text-carbon">
                    File AAB
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4 pb-3 border-b border-carbon/15">
                    <div>
                      <p className="font-label-md text-sm text-carbon font-bold">
                        Android App Bundle (.aab)
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        Wajib diunggah melalui formulir privat pasca pembayaran
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-sunburst border border-carbon text-xs font-bold text-carbon shrink-0">
                      Utama
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-sm text-carbon">
                    <li className="flex items-start gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>Ikon aplikasi 512x512 px (siapkan sendiri atau dibuatkan tim)</span>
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
                    <span>Pengajuan maksimal 1 hari kerja</span>
                    <span className="font-bold text-carbon">Garansi Pendampingan Review</span>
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
                Setiap tahapan disiapkan secara teliti agar aplikasi Anda tampil profesional di
                Google Play Store dan meminimalkan risiko penolakan tinjauan.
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
                Seluruh pembayaran diproses aman melalui Midtrans. Begitu pembayaran terkonfirmasi,
                Anda langsung diarahkan ke halaman unggah file AAB dan aset sesuai paket pilihan.
              </p>
            </div>

            <PackagePricingGrid
              initialPackages={packages}
              category="PLAYSTORE_UPLOAD"
              cardSurface="background"
            />
          </div>
        </section>

        {/* 5. FAQ PLAY STORE */}
        <section
          id="faq-playstore"
          className="scroll-mt-[72px] w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin"
        >
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-2">
                Pertanyaan seputar upload Google Play Store
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Jawaban lengkap mengenai syarat file AAB, pembuatan aset toko, kebijakan Google
                Play, dan pembaruan aplikasi.
              </p>
            </div>
            <PlayStoreFaq items={PLAYSTORE_FAQS} />
          </div>
        </section>

        {/* 6. CTA PENUTUP */}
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
