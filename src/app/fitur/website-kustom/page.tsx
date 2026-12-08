import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import {
  IconArrowRight,
  IconGlobe,
  IconLock,
  IconMessageSquare,
  IconSearch,
  IconSmartphone,
  IconWrench,
  IconZap,
} from "@/components/Icons";

const CAPABILITIES = [
  {
    code: "01",
    icon: IconZap,
    title: "Performa Cepat & Ringan",
    desc: "Dibangun di atas arsitektur Next.js modern agar halaman terbuka cepat di jaringan seluler pelanggan Indonesia.",
  },
  {
    code: "02",
    icon: IconSearch,
    title: "Struktur Siap SEO Sejak Awal",
    desc: "Meta tag, struktur heading semantik, dan sitemap disiapkan agar bisnis Anda mudah ditemukan di hasil pencarian Google.",
  },
  {
    code: "03",
    icon: IconSmartphone,
    title: "Responsif Mobile-First",
    desc: "Ditata agar nyaman dibaca dan mudah diakses lewat ponsel, tempat sebagian besar calon pembeli UMKM membuka tautan dari Instagram.",
  },
  {
    code: "04",
    icon: IconMessageSquare,
    title: "Terhubung Langsung ke WA CS AI Pega",
    desc: "Setiap tombol konsultasi dan halaman produk membawa konteks barang ke obrolan WhatsApp Pega tanpa perlu ketik ulang.",
  },
  {
    code: "05",
    icon: IconWrench,
    title: "Revisi Terkelola via Tiket Dashboard",
    desc: "Ajukan pembaruan teks, foto produk, atau halaman baru langsung melalui menu Website Bisnis di dashboard Anda.",
  },
  {
    code: "06",
    icon: IconLock,
    title: "Domain, SSL & Hosting Terkelola",
    desc: "Konfigurasi teknis domain, sertifikat keamanan HTTPS, dan deployment ditangani oleh tim PernahGa.",
  },
];

const DELIVERY_SPECS = [
  { label: "Estimasi Pengerjaan", value: "3–7 Hari Kerja" },
  { label: "Integrasi Utama", value: "WhatsApp CS AI Pega" },
  { label: "Kanal Pengajuan Revisi", value: "Tiket Dashboard Klien" },
  { label: "Standar Teknis", value: "Next.js · SSL · Mobile-First" },
];

export default function FiturWebsite() {
  return (
    <>
      <Navbar />
      <main className="pt-[72px] bg-background min-h-screen">
        {/* Hero Band */}
        <section className="w-full bg-sky-wash border-b border-carbon px-margin-sm lg:px-margin py-space-xl lg:py-space-2xl">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              <nav aria-label="Breadcrumb" className="font-label-sm text-label-sm text-on-surface-variant mb-4 flex items-center gap-2">
                <Link href="/" className="hover:text-carbon">Beranda</Link>
                <span>/</span>
                <span className="text-carbon font-bold">Website Kustom</span>
              </nav>
              <h1 className="font-headline-lg text-headline-lg-mobile md:text-[52px] md:leading-[1.04] text-carbon uppercase tracking-tight mb-4">
                Website Bisnis Kustom, Terhubung ke WA CS AI
              </h1>
              <p className="font-body-lg text-body-md md:text-body-lg text-on-primary-fixed/85 max-w-[54ch] mb-7">
                Tim PernahGa merancang website resmi yang selaras dengan merek Anda, siap menerima leads, dan langsung terhubung ke asisten WhatsApp Pega.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md shadow-[3px_3px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors"
                >
                  <span>Request Website Sekarang</span>
                  <IconArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/#harga"
                  className="min-h-[46px] inline-flex items-center px-6 py-3 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md hover:bg-soft-mist transition-colors"
                >
                  Lihat Paket Harga
                </Link>
              </div>
            </div>

            {/* Specification Sheet Specimen */}
            <div className="lg:col-span-6 bg-paper-white border border-carbon rounded-[24px] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-carbon/15 bg-surface-container-low flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-label-md text-label-md text-carbon font-bold">
                  <IconGlobe className="w-4 h-4 text-primary" />
                  <span>Spesifikasi Pengiriman Website</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-sunburst border border-carbon text-xs font-bold text-carbon">
                  Paket Pro &amp; Enterprise
                </span>
              </div>
              <div className="divide-y divide-carbon/15">
                {DELIVERY_SPECS.map((item) => (
                  <div key={item.label} className="px-5 py-4 flex items-center justify-between gap-4">
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{item.label}</span>
                    <span className="font-label-md text-label-md text-carbon font-bold text-right">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Capability Ledger */}
        <section className="w-full bg-paper-white border-b border-carbon px-margin-sm lg:px-margin py-space-2xl">
          <div className="max-w-7xl mx-auto">
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-8">
              Yang Anda Dapatkan di Website Bisnis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-b border-carbon divide-y md:divide-y-0 md:divide-x divide-carbon/15">
              {CAPABILITIES.map((item, idx) => {
                const CapIcon = item.icon;
                return (
                  <div
                    key={item.code}
                    className={`p-6 lg:p-8 ${idx >= 2 ? "md:border-t md:border-carbon/15" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="w-10 h-10 rounded-xl bg-sky-wash border border-carbon flex items-center justify-center text-carbon shrink-0">
                        <CapIcon className="w-5 h-5" />
                      </span>
                      <span className="font-label-sm text-label-sm text-primary font-bold tabular-nums">
                        {item.code}
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">{item.title}</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="w-full bg-carbon text-paper-white px-margin-sm lg:px-margin py-space-2xl">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-paper-white uppercase tracking-tight mb-3">
              Bisnis Anda layak memiliki etalase online yang kredibel
            </h2>
            <p className="font-body-md text-body-md text-paper-white/80 max-w-lg mx-auto mb-7">
              Ajukan request website dari dashboard setelah mendaftar, dan website Anda siap tayang dalam 3–7 hari kerja.
            </p>
            <Link
              href="/register"
              className="min-h-[46px] inline-flex items-center gap-2 px-7 py-3 rounded-full bg-sunburst text-carbon font-label-md text-label-md border border-carbon hover:bg-mint-pop transition-colors"
            >
              <span>Mulai Sekarang</span>
              <IconArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
