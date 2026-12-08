"use client";
import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PegaScene from "@/components/PegaScene";
import LandingInteractive from "@/components/LandingInteractive";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconBriefcase,
  IconCalendar,
  IconCamera,
  IconCheck,
  IconCheckCircle,
  IconChevronDown,
  IconClock,
  IconCoffee,
  IconGlobe,
  IconHeartPulse,
  IconLink,
  IconLock,
  IconMessageSquare,
  IconPalette,
  IconPlay,
  IconShield,
  IconShoppingBag,
  IconSliders,
  IconUpload,
  IconZap,
} from "@/components/Icons";

function FAQItem({ id, question, answer }: { id: string; question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="py-5">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-left gap-4 py-1 cursor-pointer"
        aria-expanded={open}
        aria-controls={id}
        type="button"
      >
        <span className="font-label-lg text-label-lg text-carbon">{question}</span>
        <IconChevronDown
          className={`w-5 h-5 text-carbon shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div id={id} className="pt-3 pr-8 text-on-surface-variant font-body-md text-body-md max-w-[68ch]">
          {answer}
        </div>
      )}
    </div>
  );
}

const SOLUTIONS = [
  {
    num: "01",
    tag: "WhatsApp AI CS",
    tint: "bg-mint-pop/25",
    accentBar: "bg-mint-pop",
    icon: IconMessageSquare,
    title: "Layanan Pelanggan WhatsApp Berbasis AI",
    desc: "Pega mempelajari katalog produk, harga, dan kebijakan toko Anda, lalu menjawab pertanyaan pelanggan 24/7 dengan bahasa yang natural.",
    points: [
      "Balasan instan di bawah 1 detik tanpa template kaku",
      "Human Takeover otomatis saat butuh keputusan tim Anda",
    ],
    href: "/fitur/wa-cs-ai",
    cta: "Pelajari WA CS AI",
  },
  {
    num: "02",
    tag: "Instagram Autopost",
    tint: "bg-lavender/35",
    accentBar: "bg-lavender",
    icon: IconCamera,
    title: "Otomasi Konten & Jadwal Instagram",
    desc: "Susun ide konten, copywriting caption, rekomendasi visual, dan jadwal terbit mingguan tanpa menghabiskan jam kerja produktif Anda.",
    points: [
      "Mode One-Click Approval sebelum konten tayang otomatis",
      "Riset hashtag relevan dan kalender publikasi konsisten",
    ],
    href: "/fitur/instagram-autopost",
    cta: "Pelajari IG Autopost",
  },
  {
    num: "03",
    tag: "Website Bisnis Kustom",
    tint: "bg-sky-wash/70",
    accentBar: "bg-electric-blue",
    icon: IconGlobe,
    title: "Website Bisnis Kustom Terhubung AI",
    desc: "Dibangun khusus sesuai karakter merek Anda dengan performa cepat, siap SEO, dan langsung meneruskan pengunjung ke WhatsApp Pega.",
    points: [
      "Sinkronisasi real-time dengan konteks produk di WhatsApp",
      "Revisi fleksibel melalui sistem tiket di dashboard Anda",
    ],
    href: "/fitur/website-kustom",
    cta: "Pelajari Website Kustom",
  },
];

const SECTORS = [
  {
    badgeBg: "bg-sunburst",
    icon: IconShoppingBag,
    title: "Toko Online & Retail",
    desc: "Pertanyaan stok ukuran, warna, ongkir ekspedisi, dan konfirmasi pembayaran dijawab instan agar tim Anda fokus mengemas pesanan.",
  },
  {
    badgeBg: "bg-mint-pop",
    icon: IconCoffee,
    title: "Kuliner & Kafe",
    desc: "Reservasi meja, informasi menu terlaris, promo harian, serta jam operasional tersaji otomatis saat jam sibuk restoran.",
  },
  {
    badgeBg: "bg-lavender",
    icon: IconHeartPulse,
    title: "Klinik & Salon",
    desc: "Penjadwalan sesi perawatan atau konsultasi dokter terhubung rapi beserta pengingat otomatis ke WhatsApp pelanggan.",
  },
  {
    badgeBg: "bg-sky-wash",
    icon: IconBriefcase,
    title: "Jasa Profesional",
    desc: "Kualifikasi calon klien, penjadwalan konsultasi awal, hingga pengiriman profil perusahaan berjalan terstruktur.",
  },
  {
    badgeBg: "bg-sunburst",
    icon: IconPalette,
    title: "Kreator & Freelancer",
    desc: "Kirimkan rate card dan portofolio otomatis bagi calon klien yang bertanya melalui DM atau WhatsApp tanpa memecah fokus kerja.",
  },
];

const FAQS = [
  {
    q: "Berapa lama proses aktivasi setelah mendaftar?",
    a: "Setelah mendaftar, proses onboarding Pega membutuhkan waktu rata-rata 15 menit: unggah katalog produk atau FAQ, hubungkan nomor WhatsApp, dan Pega siap aktif membalas pelanggan tanpa instalasi teknis.",
  },
  {
    q: "Bagaimana cara Pega mempelajari produk bisnis saya?",
    a: "Anda cukup mengunggah katalog PDF, tautan toko, dokumen FAQ produk, atau menuliskan poin informasi penting di dashboard. Anda juga dapat memperbarui data stok dan harga kapan saja.",
  },
  {
    q: "Apakah publikasi Instagram dapat berjalan sepenuhnya otomatis?",
    a: "Ya. Tersedia mode semi-otomatis (draf disiapkan AI dan baru terbit setelah Anda klik Setujui) serta mode autopilot penuh sesuai jadwal mingguan yang Anda tetapkan.",
  },
  {
    q: "Bagaimana keamanan data pelanggan dan bisnis saya?",
    a: "Seluruh data percakapan, katalog produk, dan informasi pelanggan disimpan dalam ruang kerja terisolasi (isolated tenant) dengan enkripsi AES-256. Data Anda tidak digunakan untuk melatih AI bisnis lain.",
  },
  {
    q: "Apakah ada kontrak komitmen jangka panjang?",
    a: "Tidak ada kontrak mengikat. Anda dapat berlangganan bulanan dan berhenti atau mengubah paket kapan pun tanpa biaya penalti.",
  },
];

export default function Page() {
  return (
    <>
      <Navbar />
      <main className="w-full pt-[72px] flex-1 bg-background overflow-x-clip">
        {/* 1. HERO SECTION */}
        <section className="hero-3d w-full overflow-x-clip bg-sky-wash border-b border-carbon px-margin-sm lg:px-margin py-space-xl lg:py-space-2xl">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 min-w-0 text-left">
              <h1 className="font-display-lg text-[42px] leading-[1.02] sm:text-[54px] lg:text-[66px] text-carbon uppercase tracking-[-0.02em] mb-5">
                Asisten AI WhatsApp &amp; Instagram untuk Bisnis Anda
              </h1>
              <p className="font-body-lg text-body-md md:text-body-lg text-on-primary-fixed/85 max-w-[54ch] mb-7 leading-relaxed">
                Balas pesan pelanggan otomatis 24/7, jadwalkan konten Instagram mingguan, dan miliki website bisnis yang langsung terhubung dalam satu dashboard terpadu.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mb-5">
                <Link
                  href="/register"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-md shadow-[4px_4px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors"
                >
                  <span>Mulai Uji Coba Gratis 3 Hari</span>
                  <IconArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#demo-interaktif"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-carbon bg-paper-white text-carbon font-label-lg text-label-md hover:bg-soft-mist transition-colors"
                >
                  <IconPlay className="w-3.5 h-3.5 text-carbon" />
                  <span>Coba Simulasi Langsung</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-label-sm text-label-sm text-on-primary-fixed/85">
                <span className="inline-flex items-center gap-1.5">
                  <IconCheckCircle className="w-4 h-4 text-primary shrink-0" />
                  <span>Tanpa kartu kredit</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconClock className="w-4 h-4 text-primary shrink-0" />
                  <span>Setup 15 menit</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconShield className="w-4 h-4 text-primary shrink-0" />
                  <span>Official Meta Cloud API</span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <PegaScene />
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE WORKBENCH SHOWCASE */}
        <section
          id="demo-interaktif"
          className="scroll-mt-[72px] w-full bg-paper-white border-b border-carbon py-space-xl lg:py-space-2xl px-margin-sm lg:px-margin"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight">
                  Lihat cara Pega bekerja langsung
                </h2>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                Eksplorasi alur balasan WhatsApp, persetujuan jadwal Instagram, dan integrasi etalase web sebelum mendaftar.
              </p>
            </div>
            <LandingInteractive />
          </div>
        </section>

        {/* 3. TRUST & SCALE BAR */}
        <section className="w-full bg-surface-container-low border-b border-carbon py-6 px-margin-sm lg:px-margin">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-label-lg text-label-lg text-carbon font-bold tabular-nums">
                1.200+ bisnis &amp; UMKM
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                · Lebih dari 450.000 percakapan pelanggan dilayani otomatis setiap bulan
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-label-sm text-label-sm text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5 text-carbon font-semibold">
                <IconShoppingBag className="w-3.5 h-3.5 text-primary" />
                Fashion Store
              </span>
              <span className="inline-flex items-center gap-1.5 text-carbon font-semibold">
                <IconCoffee className="w-3.5 h-3.5 text-primary" />
                Kedai Kopi &amp; F&amp;B
              </span>
              <span className="inline-flex items-center gap-1.5 text-carbon font-semibold">
                <IconHeartPulse className="w-3.5 h-3.5 text-primary" />
                Klinik Kecantikan
              </span>
              <span className="inline-flex items-center gap-1.5 text-carbon font-semibold">
                <IconBriefcase className="w-3.5 h-3.5 text-primary" />
                Jasa Konsultan
              </span>
              <span className="inline-flex items-center gap-1.5 text-carbon font-semibold">
                <IconPalette className="w-3.5 h-3.5 text-primary" />
                Studio Kreatif
              </span>
            </div>
          </div>
        </section>

        {/* 4. TANTANGAN OPERASIONAL (EDITORIAL LEDGER) */}
        <section className="w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mb-10">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-3">
                Operasional berulang menghambat pertumbuhan bisnis Anda
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-[60ch]">
                Waktu tim terlalu berharga jika habis hanya untuk membalas pertanyaan stok yang sama atau bingung menyiapkan ide konten setiap hari.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-carbon divide-y md:divide-y-0 md:divide-x divide-carbon/20 bg-paper-white">
              <div className="p-6 lg:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <p className="font-display-lg text-[44px] leading-none text-ember tabular-nums">
                      45 mnt
                    </p>
                    <span className="w-10 h-10 rounded-xl bg-sunburst/35 border border-carbon flex items-center justify-center text-carbon shrink-0">
                      <IconClock className="w-5 h-5" />
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
                    Respons pelanggan terlalu lambat
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Keterlambatan membalas pesan berisiko menurunkan peluang closing hingga <strong className="text-carbon">70%</strong> karena pembeli cepat berpindah ke toko lain.
                  </p>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Rata-rata waktu balas manual UMKM
                </span>
              </div>

              <div className="p-6 lg:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <p className="font-display-lg text-[44px] leading-none text-tertiary tabular-nums">
                      0 post
                    </p>
                    <span className="w-10 h-10 rounded-xl bg-lavender/60 border border-carbon flex items-center justify-center text-carbon shrink-0">
                      <IconCalendar className="w-5 h-5" />
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
                    Konten Instagram berhenti saat sibuk
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Aktivitas feed yang tidak teratur melemahkan kepercayaan calon pembeli. Riset ide, caption, dan hashtag menyita jam kerja produktif.
                  </p>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Jangkauan organik turun saat akun pasif
                </span>
              </div>

              <div className="p-6 lg:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <p className="font-display-lg text-[44px] leading-none text-primary">
                      Tanpa Web
                    </p>
                    <span className="w-10 h-10 rounded-xl bg-sky-wash border border-carbon flex items-center justify-center text-carbon shrink-0">
                      <IconGlobe className="w-5 h-5" />
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
                    Etalase online belum kredibel
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Pembuatan website konvensional sering mahal dan terpisah dari WhatsApp, sehingga calon pembeli ragu sebelum bertanya lebih lanjut.
                  </p>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Terintegrasi langsung dengan Pega AI
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. TIGA FUNGSI OPERASIONAL */}
        <section id="fitur" className="scroll-mt-[72px] w-full bg-paper-white border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight max-w-2xl">
                Tiga fungsi operasional utama dalam satu platform
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
                Terhubung langsung dengan WhatsApp Cloud API dan Meta Graph API resmi.
              </p>
            </div>

            <div className="border-t border-carbon divide-y divide-carbon">
              {SOLUTIONS.map((item) => {
                const SolutionIcon = item.icon;
                return (
                  <div
                    key={item.num}
                    className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                  >
                    <div className="lg:col-span-3 flex items-center gap-3.5">
                      <span className="font-display-lg text-[40px] leading-none text-carbon tabular-nums">
                        {item.num}
                      </span>
                      <span
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-carbon ${item.tint} font-label-sm text-label-sm text-carbon font-bold`}
                      >
                        <SolutionIcon className="w-4 h-4 text-carbon shrink-0" />
                        <span>{item.tag}</span>
                      </span>
                    </div>

                    <div className="lg:col-span-6">
                      <h3 className="font-headline-md text-headline-md text-carbon mb-2">
                        {item.title}
                      </h3>
                      <p className="font-body-md text-body-md text-on-surface-variant mb-4 max-w-[58ch]">
                        {item.desc}
                      </p>
                      <ul className="space-y-1.5">
                        {item.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2 font-body-sm text-body-sm text-carbon">
                            <IconCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-3 flex lg:justify-end">
                      <Link
                        href={item.href}
                        className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-sm hover:bg-carbon hover:text-paper-white transition-colors"
                      >
                        <span>{item.cta}</span>
                        <IconArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. ARSITEKTUR PEGA */}
        <section className="w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-full bg-mint-pop border border-carbon overflow-hidden shrink-0">
                  <img src="/logo.png" alt="Pega AI" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-label-md text-label-md text-carbon font-bold">
                    Arsitektur Workspace Terisolasi
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    Dirancang khusus untuk keamanan data UMKM
                  </p>
                </div>
              </div>

              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-3">
                Pega: staf digital yang memahami bisnis Anda
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-[50ch]">
                Bukan chatbot kaku berbasis menu angka. Setiap akun memiliki workspace terpisah sehingga katalog, harga, dan gaya bahasa Anda tetap terjaga.
              </p>
            </div>

            <div className="lg:col-span-7 border border-carbon rounded-[24px] bg-paper-white divide-y divide-carbon/15">
              <div className="p-5 sm:p-6 flex items-start gap-4">
                <span className="w-10 h-10 rounded-xl bg-sky-wash border border-carbon flex items-center justify-center text-carbon shrink-0 mt-0.5">
                  <IconLock className="w-5 h-5" />
                </span>
                <div>
                  <span className="font-label-sm text-label-sm text-primary font-bold uppercase block mb-0.5">
                    01 · Isolasi Data
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-carbon mb-1">
                    Enkripsi End-to-End AES-256
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Data katalog dan riwayat percakapan pelanggan disimpan per tenant dan tidak pernah dibagikan atau dipakai melatih akun lain.
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex items-start gap-4">
                <span className="w-10 h-10 rounded-xl bg-lavender border border-carbon flex items-center justify-center text-carbon shrink-0 mt-0.5">
                  <IconMessageSquare className="w-5 h-5" />
                </span>
                <div>
                  <span className="font-label-sm text-label-sm text-secondary font-bold uppercase block mb-0.5">
                    02 · Adaptasi
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-carbon mb-1">
                    Memahami Variasi Bahasa Pembeli
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Mengenali singkatan, istilah lokal, maupun pertanyaan beruntun seputar ukuran, varian, dan estimasi ongkir.
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex items-start gap-4">
                <span className="w-10 h-10 rounded-xl bg-mint-pop border border-carbon flex items-center justify-center text-carbon shrink-0 mt-0.5">
                  <IconSliders className="w-5 h-5" />
                </span>
                <div>
                  <span className="font-label-sm text-label-sm text-tertiary font-bold uppercase block mb-0.5">
                    03 · Kendali
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-carbon mb-1">
                    Gaya Bahasa Sesuai Persona Brand
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Atur sapaan formal korporat, santai akrab, atau ramah kasual sesuai karakter toko Anda, lengkap dengan pengalihan ke admin manusia kapan saja.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. CARA KERJA */}
        <section className="w-full bg-paper-white border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight">
                Mulai dalam 15 menit, tiga langkah
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                Tanpa instalasi rumit, tanpa coding, dan tidak memerlukan tim IT khusus.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border border-carbon rounded-[24px] p-6 bg-background">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="w-11 h-11 rounded-xl bg-sunburst border border-carbon flex items-center justify-center text-carbon shrink-0">
                    <IconUpload className="w-5 h-5" />
                  </span>
                  <span className="font-display-lg text-[36px] leading-none text-carbon tabular-nums">
                    01
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
                  Unggah Profil &amp; Katalog Bisnis
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Masukkan PDF katalog, daftar harga, FAQ umum, atau tautan website Anda, lalu pilih gaya bahasa yang diinginkan.
                </p>
              </div>

              <div className="border border-carbon rounded-[24px] p-6 bg-background">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="w-11 h-11 rounded-xl bg-mint-pop border border-carbon flex items-center justify-center text-carbon shrink-0">
                    <IconLink className="w-5 h-5" />
                  </span>
                  <span className="font-display-lg text-[36px] leading-none text-carbon tabular-nums">
                    02
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
                  Hubungkan WhatsApp &amp; Instagram
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Pindai QR resmi Meta WhatsApp Business dan otorisasi akun Instagram Profesional Anda dalam beberapa klik aman.
                </p>
              </div>

              <div className="border border-carbon rounded-[24px] p-6 bg-background">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="w-11 h-11 rounded-xl bg-sky-wash border border-carbon flex items-center justify-center text-carbon shrink-0">
                    <IconZap className="w-5 h-5" />
                  </span>
                  <span className="font-display-lg text-[36px] leading-none text-carbon tabular-nums">
                    03
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
                  Pega Mulai Beroperasi 24/7
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Pega langsung aktif melayani chat pembeli serta menyiapkan draf konten feed untuk Anda tinjau di dashboard.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/register"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-full border border-carbon bg-mint-pop text-carbon font-label-md text-label-md shadow-[3px_3px_0px_#000000] hover:bg-mint-pop/80 transition-colors"
              >
                <span>Coba Gratis Sekarang Tanpa Kartu Kredit</span>
                <IconArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 8. PAKET BERLANGGANAN (PRICING) */}
        <section
          className="scroll-mt-[72px] w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin"
          id="harga"
        >
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-10">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-2">
                Paket transparan sesuai skala bisnis
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Uji coba gratis 3 hari pada seluruh paket. Berhenti kapan saja tanpa kontrak jangka panjang.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {/* Starter */}
              <div className="bg-paper-white border border-carbon rounded-[28px] p-6 lg:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-headline-md text-headline-md text-carbon">Starter</span>
                    <span className="px-3 py-0.5 rounded-full border border-carbon bg-background font-label-sm text-label-sm text-on-surface-variant">
                      Solopreneur
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-5">
                    Untuk pelaku usaha perorangan yang mulai mengotomasi layanan chat pelanggan.
                  </p>
                  <div className="mb-6 pb-4 border-b border-carbon/20">
                    <span className="font-display-lg text-[56px] leading-none text-carbon tabular-nums">
                      Rp150rb
                    </span>
                    <span className="font-label-md text-label-md text-on-surface-variant ml-1">
                      / bulan
                    </span>
                  </div>
                  <ul className="space-y-2.5 font-body-sm text-body-sm text-carbon mb-7">
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>Hingga <strong>1.000 percakapan</strong> / bulan</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>1 Nomor WhatsApp Bisnis</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>Publikasi otomatis konten teks IG</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>Mode Human Takeover dasar</span>
                    </li>
                  </ul>
                </div>
                <Link
                  className="min-h-[46px] w-full inline-flex items-center justify-center rounded-full border border-carbon bg-background text-carbon font-label-md text-label-md hover:bg-soft-mist transition-colors"
                  href="/register"
                >
                  Mulai Uji Coba Gratis 3 Hari
                </Link>
              </div>

              {/* Pro */}
              <div className="bg-sunburst/20 border-2 border-carbon rounded-[28px] p-6 lg:p-7 flex flex-col justify-between shadow-[6px_6px_0px_#000000]">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-headline-md text-headline-md text-carbon">Pro</span>
                    <span className="px-3 py-0.5 rounded-full border border-carbon bg-sunburst font-label-sm text-label-sm text-carbon font-bold">
                      Paling Populer
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-5">
                    Ideal bagi toko dan brand berkembang yang butuh tim otomatis lengkap.
                  </p>
                  <div className="mb-6 pb-4 border-b border-carbon/20">
                    <span className="font-display-lg text-[56px] leading-none text-carbon tabular-nums">
                      Rp350rb
                    </span>
                    <span className="font-label-md text-label-md text-on-surface-variant ml-1">
                      / bulan
                    </span>
                  </div>
                  <ul className="space-y-2.5 font-body-sm text-body-sm text-carbon mb-7">
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-secondary shrink-0" />
                      <span><strong>5.000 percakapan</strong> AI tingkat lanjut</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-secondary shrink-0" />
                      <span>WhatsApp + Instagram Auto Post</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-secondary shrink-0" />
                      <span>Publikasi gambar dan carousel feed</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-secondary shrink-0" />
                      <span>Akses pembuatan <strong>Website Kustom</strong></span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-secondary shrink-0" />
                      <span>Prioritas respon AI &lt; 1 detik</span>
                    </li>
                  </ul>
                </div>
                <Link
                  className="min-h-[46px] w-full inline-flex items-center justify-center rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-primary hover:border-primary transition-colors"
                  href="/register"
                >
                  Mulai Uji Coba Gratis 3 Hari
                </Link>
              </div>

              {/* Enterprise */}
              <div className="bg-paper-white border border-carbon rounded-[28px] p-6 lg:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-headline-md text-headline-md text-carbon">Enterprise</span>
                    <span className="px-3 py-0.5 rounded-full border border-carbon bg-background font-label-sm text-label-sm text-on-surface-variant">
                      Custom
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-5">
                    Untuk volume tinggi, multi-cabang, dan integrasi alur bisnis kompleks.
                  </p>
                  <div className="mb-6 pb-4 border-b border-carbon/20">
                    <span className="font-display-lg text-[56px] leading-none text-carbon">
                      Kustom
                    </span>
                    <span className="font-label-md text-label-md text-on-surface-variant block mt-1">
                      Sesuai kebutuhan spesifik
                    </span>
                  </div>
                  <ul className="space-y-2.5 font-body-sm text-body-sm text-carbon mb-7">
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>Percakapan tanpa batas (Unlimited)</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>Multi-nomor WhatsApp &amp; Multi-akun IG</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>Integrasi API CRM / ERP khusus</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <IconCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>Dedicated Account Manager &amp; SLA 99.9%</span>
                    </li>
                  </ul>
                </div>
                <a
                  className="min-h-[46px] w-full inline-flex items-center justify-center rounded-full border border-carbon bg-background text-carbon font-label-md text-label-md hover:bg-soft-mist transition-colors"
                  href="https://wa.me/6281538724063"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Hubungi Tim Kami
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 9. SOLUSI INDUSTRI (RULED DIRECTORY GRID) */}
        <section
          id="solusi-industri"
          className="scroll-mt-[72px] w-full bg-paper-white border-b border-carbon py-space-2xl px-margin-sm lg:px-margin"
        >
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-10">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-2">
                Dirancang untuk beragam industri Indonesia
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Alur percakapan dan kalender konten menyesuaikan karakter belanja pelanggan lokal.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-carbon rounded-[24px] overflow-hidden bg-background">
              {SECTORS.map((sec, idx) => {
                const SectorIcon = sec.icon;
                return (
                  <div
                    key={sec.title}
                    className={`p-6 border-carbon/15 ${
                      idx < 3 ? "lg:border-b" : ""
                    } ${idx % 3 !== 2 ? "lg:border-r" : ""} border-b md:border-b lg:last:border-b-0`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <span
                        className={`w-10 h-10 rounded-xl border border-carbon ${sec.badgeBg} text-carbon flex items-center justify-center shrink-0`}
                        aria-hidden="true"
                      >
                        <SectorIcon className="w-5 h-5" />
                      </span>
                      <h3 className="font-headline-sm text-headline-sm text-carbon">{sec.title}</h3>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{sec.desc}</p>
                  </div>
                );
              })}

              <a
                href="https://wa.me/6281538724063"
                target="_blank"
                rel="noopener noreferrer"
                className="p-6 bg-carbon text-paper-white flex items-center justify-between gap-4 hover:bg-primary transition-colors"
              >
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-paper-white mb-1">
                    Industri Lainnya?
                  </h3>
                  <p className="font-body-sm text-body-sm text-paper-white/80">
                    Konsultasikan alur khusus bisnis Anda bersama tim kami via WhatsApp.
                  </p>
                </div>
                <span className="w-10 h-10 rounded-full bg-sunburst text-carbon border border-carbon flex items-center justify-center shrink-0">
                  <IconArrowUpRight className="w-5 h-5" />
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* 10. FAQ */}
        <section
          className="scroll-mt-[72px] w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin"
          id="faq"
        >
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-2">
                Pertanyaan yang sering diajukan
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Informasi penting seputar aktivasi, integrasi, keamanan data, dan langganan PernahGa.
              </p>
            </div>

            <div className="border-t border-b border-carbon divide-y divide-carbon/20">
              {FAQS.map((item, idx) => (
                <FAQItem key={item.q} id={`faq-answer-${idx}`} question={item.q} answer={item.a} />
              ))}
            </div>
          </div>
        </section>

        {/* 11. CTA PENUTUP */}
        <section className="w-full bg-lavender px-margin-sm lg:px-margin py-space-2xl" id="uji-coba">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-[52px] md:leading-[1.05] text-carbon uppercase tracking-tight mb-4">
              Tingkatkan efisiensi operasional bisnis Anda mulai hari ini
            </h2>
            <p className="font-body-lg text-body-md md:text-body-lg text-on-secondary-fixed/85 max-w-2xl mx-auto mb-8">
              Coba PernahGa selama 3 hari tanpa biaya dan rasakan langsung dampaknya pada kecepatan respon serta konsistensi konten bisnis Anda.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-6">
              <Link
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-md shadow-[4px_4px_0px_#55db9c] hover:bg-primary hover:border-primary transition-colors"
                href="/register"
              >
                <span>Mulai Uji Coba Gratis 3 Hari</span>
                <IconArrowRight className="w-4 h-4" />
              </Link>
              <a
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-carbon bg-paper-white text-carbon font-label-lg text-label-md hover:bg-soft-mist transition-colors"
                href="https://wa.me/6281538724063"
                rel="noopener noreferrer"
                target="_blank"
              >
                <IconMessageSquare className="w-4 h-4 text-primary" />
                <span>Tanya Tim via WhatsApp</span>
              </a>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-on-secondary-fixed font-label-sm">
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="w-4 h-4" />
                Tanpa Kartu Kredit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="w-4 h-4" />
                Setup 15 Menit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="w-4 h-4" />
                Bantuan Onboarding Tim Teknis
              </span>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
