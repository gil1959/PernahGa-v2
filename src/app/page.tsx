"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PegaScene from "@/components/PegaScene";
import DepthSurface from "@/components/DepthSurface";

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="faq-item bg-paper-white border border-carbon rounded-[20px] overflow-hidden shadow-[3px_3px_0px_#000000]">
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-space-md md:p-space-lg flex items-center justify-between text-left cursor-pointer bg-paper-white transition-colors"
        aria-expanded={open}
        type="button"
      >
        <span className="font-label-lg text-label-lg text-carbon pr-4">{question}</span>
        <span className={"material-symbols-outlined text-carbon transition-transform duration-200" + (open ? " rotate-180" : "")}>expand_more</span>
      </button>
      {open && (
        <div className="px-space-md md:px-space-lg pb-space-lg pt-0 text-on-surface-variant font-body-md text-body-md border-t border-carbon/10">
          {answer}
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <>
<Navbar />
<main className="w-full pt-20 flex-1 bg-background"><DepthSurface>
{/*  1. HERO SECTION  */}
<section className="hero-3d w-full bg-sky-wash border-b border-carbon px-margin-sm lg:px-margin py-space-xl lg:py-space-2xl relative overflow-hidden">
{/*  Playful Floating Deco Stickers  */}
<div className="hero-response-sticker absolute top-6 right-10 hidden lg:flex items-center gap-space-xs bg-sunburst px-space-md py-1.5 rounded-full border border-carbon rotate-6 shadow-[3px_3px_0px_#000000] z-10">
<span className="material-symbols-outlined text-carbon text-lg">bolt</span>
<span className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Fast Respon 2.4s</span>
</div>
<div className="absolute bottom-8 left-6 hidden lg:flex items-center gap-space-xs bg-mint-pop px-space-md py-1.5 rounded-full border border-carbon -rotate-3 shadow-[3px_3px_0px_#000000] z-10">
<span className="material-symbols-outlined text-carbon text-lg">verified</span>
<span className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Official Meta Cloud API</span>
</div>
<div className="max-w-7xl mx-auto flex flex-col items-center text-center">
<div className="hero-3d-grid">
<div className="hero-3d-copy">
{/*  Badge Pill  */}
<div className="inline-flex items-center gap-2 px-space-md py-1.5 rounded-full border border-carbon bg-paper-white mb-space-md shadow-[2px_2px_0px_#000000]">
<span className="w-2.5 h-2.5 rounded-full bg-ember animate-ping"></span>
<span className="font-label-md text-label-md text-carbon tracking-tight"><span className="inline-flex items-center gap-1.5"><svg className="w-4 h-4 text-carbon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path></svg><span className="">KELOLA BISNIS LEBIH MUDAH DENGAN AI</span></span></span>
</div>
{/*  Main Headline  */}
<h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon max-w-4xl tracking-tight leading-tight uppercase my-space-lg md:my-space-xl">
        Asisten AI untuk Layanan Pelanggan WhatsApp dan Manajemen Konten Instagram Bisnis Anda
      </h1>
{/*  Subhead  */}
<p className="font-body-lg text-body-md md:text-body-lg text-on-surface-variant max-w-2xl mb-space-2xl leading-relaxed">
        PernahGa membantu UMKM dan profesional merespons pelanggan secara otomatis, merencanakan konten Instagram, dan mengelola website bisnis dalam satu dashboard terpadu.
      </p>
{/*  CTAs  */}
<div className="flex flex-wrap items-center justify-center gap-space-md mb-space-2xl z-20">
<a className="inline-flex items-center justify-center gap-2 px-space-xl py-3.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-lg shadow-[4px_4px_0px_#ffd731] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_#ffd731] transition-all" href="/register">
<span className="">Mulai Uji Coba Gratis 3 Hari</span>
<span className="material-symbols-outlined text-xl">arrow_forward</span>
</a>
<a className="inline-flex items-center justify-center gap-2 px-space-lg py-3.5 rounded-full border border-carbon bg-paper-white text-carbon font-label-lg text-label-lg hover:bg-soft-mist transition-all shadow-[2px_2px_0px_#000000]" href="#konsultasi">
<span className="material-symbols-outlined text-xl">chat</span>
<span className="">Konsultasi Demo</span>
</a>
</div>
</div>
<PegaScene />
</div>
{/*  Interactive Mockup Canvas (Collage Style)  */}
<div className="hero-mockups w-full max-w-5xl relative mt-space-sm">
<div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
{/*  Mockup Left: WhatsApp Chat Stream with Pega  */}
<div data-depth className="depth-card depth-chat lg:col-span-7 bg-paper-white border border-carbon rounded-[28px] p-space-md md:p-space-lg text-left shadow-[6px_6px_0px_#000000] relative">
{/*  Header bar of WhatsApp Simulator  */}
<div className="flex items-center justify-between border-b border-carbon/20 pb-space-sm mb-space-md">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-full border border-carbon bg-mint-pop overflow-hidden flex items-center justify-center text-carbon font-bold shadow-[1px_1px_0px_#000000]">
<img src="/logo.png" alt="Pega" className="w-full h-full object-cover" />
</div>
<div>
<div className="flex items-center gap-1.5">
<span className="font-label-md text-label-md text-carbon">Pega - Butik Zahra CS</span>
<span className="w-2 h-2 rounded-full bg-mint-pop border border-carbon"></span>
</div>
<span className="font-label-sm text-label-sm text-on-surface-variant font-normal">Online 24/7 • Respon Instan</span>
</div>
</div>
<div className="flex items-center gap-1.5 bg-sky-wash border border-carbon px-space-sm py-1 rounded-full text-carbon font-label-sm text-label-sm">
<span className="material-symbols-outlined text-sm">lock</span>
<span className="">Auto-Pilot AI</span>
</div>
</div>
{/*  Chat bubbles  */}
<div className="flex flex-col gap-space-md py-space-xs font-body-sm text-body-sm">
{/*  Customer incoming message  */}
<div className="self-start max-w-[85%] bg-soft-mist border border-carbon rounded-2xl rounded-tl-xs p-space-sm text-on-surface">
<p className="">Halo kak! Mau tanya dong, ada stok gamis Zahra size L warna Sage Green ga ya? Buat kirim ke Bandung bisa sameday?</p>
<span className="block text-right font-label-sm text-label-sm text-outline mt-1 font-normal">14:02</span>
</div>
{/*  Pega AI immediate reply  */}
<div className="self-end max-w-[90%] bg-mint-pop/30 border border-carbon rounded-2xl rounded-tr-xs p-space-sm text-carbon">
<div className="flex items-center gap-1 mb-1 font-label-sm text-label-sm text-secondary font-bold">
<span className="material-symbols-outlined text-sm">auto_awesome</span> Pega AI (0.8 detik)
                </div>
<p className="">Ready kak. Untuk Gamis Zahra Sage Green size L sisa 3 pcs ya. Bisa banget kirim sameday via Paxel atau Grab Express sebelum jam 16:00 WIB.</p>
<div className="mt-space-sm p-space-xs bg-paper-white border border-carbon rounded-xl flex items-center justify-between gap-space-sm">
<div className="flex items-center gap-2">
<span className="material-symbols-outlined text-ember text-xl">local_mall</span>
<div>
<p className="font-label-sm text-label-sm text-carbon leading-none">Checkout Cepat</p>
<span className="text-xs text-on-surface-variant">Rp189.000 (Potongan 10%)</span>
</div>
</div>
<span className="px-space-sm py-1 bg-carbon text-paper-white text-xs font-bold rounded-full">Beli</span>
</div>
<span className="block text-right font-label-sm text-label-sm text-on-surface-variant mt-1 font-normal">14:02 • Terkirim</span>
</div>
</div>
{/*  Mini Input Simulation  */}
<div className="mt-space-md pt-space-xs flex items-center gap-space-sm">
<div className="flex-1 bg-surface-container-low border border-carbon rounded-full px-space-md py-2 text-outline font-body-sm text-body-sm flex items-center justify-between">
<span className="">Pelanggan sedang mengetik...</span>
<span className="material-symbols-outlined text-lg">mic</span>
</div>
<div className="w-9 h-9 rounded-full bg-carbon text-paper-white flex items-center justify-center border border-carbon">
<span className="material-symbols-outlined text-sm">send</span>
</div>
</div>
</div>
{/*  Mockup Right: Instagram Planner & Sticker Cluster  */}
<div className="lg:col-span-5 flex flex-col gap-space-md">
{/*  Planner Sticker Card  */}
<div data-depth className="depth-card depth-planner bg-lavender border border-carbon rounded-[28px] p-space-md text-left shadow-[5px_5px_0px_#000000]">
<div className="flex items-center justify-between mb-space-sm">
<div className="flex items-center gap-space-xs">
<span className="w-3 h-3 rounded-full bg-ember border border-carbon"></span>
<span className="font-label-md text-label-md text-carbon uppercase">Kalender Feed IG</span>
</div>
<span className="bg-paper-white border border-carbon px-space-xs py-0.5 rounded-full font-label-sm text-label-sm text-carbon font-bold">Terjadwal</span>
</div>
<div className="bg-paper-white border border-carbon rounded-xl p-space-sm mb-space-sm">
<div className="flex items-start gap-space-sm">
<div className="w-14 h-14 rounded-lg bg-sunburst border border-carbon flex items-center justify-center shrink-0">
<span className="material-symbols-outlined text-2xl text-carbon">photo_library</span>
</div>
<div className="flex-1 min-w-0">
<span className="text-xs font-bold text-secondary uppercase tracking-tight">Carousel Edukasi</span>
<p className="font-label-md text-label-md text-carbon truncate">5 Tips Mix &amp; Match Gamis Pastel</p>
<p className="text-xs text-on-surface-variant">Besok, 18:30 WIB • Auto-Publish</p>
</div>
</div>
<div className="mt-space-xs pt-space-xs border-t border-carbon/10 flex items-center justify-between">
<span className="font-label-sm text-label-sm text-mint-pop bg-carbon px-2 py-0.5 rounded-full">Siap Tayang</span>
<span className="font-label-sm text-label-sm text-carbon underline cursor-pointer">Edit Caption</span>
</div>
</div>
{/*  Quick Status Metrics  */}
<div className="grid grid-cols-2 gap-space-sm">
<div className="bg-paper-white border border-carbon rounded-xl p-space-xs text-center">
<span className="font-headline-sm text-headline-sm text-carbon block">99.4%</span>
<span className="font-label-sm text-label-sm text-on-surface-variant font-normal">Akurasi Jawaban</span>
</div>
<div className="bg-paper-white border border-carbon rounded-xl p-space-xs text-center">
<span className="font-headline-sm text-headline-sm text-carbon block">4.8x</span>
<span className="font-label-sm text-label-sm text-on-surface-variant font-normal">Kenaikan Closing</span>
</div>
</div>
</div>
{/*  Sticker Stack Ribbon  */}
<div className="flex items-center justify-around bg-paper-white border border-carbon rounded-full p-2 shadow-[3px_3px_0px_#000000]"><div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sunburst border border-carbon text-xs font-bold text-carbon"><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg><span className="">24/7 Tanpa Cuti</span></div><div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mint-pop border border-carbon text-xs font-bold text-carbon"><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg><span className="">WhatsApp Resmi</span></div><div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-wash border border-carbon text-xs font-bold text-carbon"><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg><span className="">3 Hari Gratis</span></div></div>
</div>
</div>
</div>
</div>
</section>
{/*  2. TRUST BAR  */}
<section className="w-full bg-paper-white border-b border-carbon py-space-lg px-margin-sm lg:px-margin">
<div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-space-md"><div className="flex flex-col md:flex-row items-center justify-between gap-space-md"><div className="text-center md:text-left"><p className="font-label-md text-label-md text-carbon tracking-tight flex items-center justify-center md:justify-start gap-1.5"><svg className="w-4 h-4 text-sunburst fill-current stroke-carbon stroke-1" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg><span className="">Dipercaya oleh <span className="text-ember font-extrabold underline">1.200+ bisnis &amp; UMKM</span> di berbagai industri</span></p><p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Lebih dari 450.000 percakapan pelanggan telah dilayani otomatis bulan ini.</p></div><div className="flex flex-wrap items-center justify-center md:justify-end gap-space-xs"><span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-soft-mist text-carbon font-label-sm text-label-sm font-bold"><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-2Z"></path><path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path></svg>Fashion Store</span><span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-soft-mist text-carbon font-label-sm text-label-sm font-bold"><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"></path><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"></path><line x1="6" x2="6" y1="2" y2="4"></line><line x1="10" x2="10" y1="2" y2="4"></line><line x1="14" x2="14" y1="2" y2="4"></line></svg>Kedai Kopi &amp; F&amp;B</span><span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-soft-mist text-carbon font-label-sm text-label-sm font-bold"><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>Klinik Kecantikan</span><span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-soft-mist text-carbon font-label-sm text-label-sm font-bold"><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>Jasa Konsultan</span><span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-soft-mist text-carbon font-label-sm text-label-sm font-bold"><svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"></circle><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"></circle><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"></circle><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path></svg>Studio Kreatif</span></div></div></div>
</section>
{/*  3. TANTANGAN BISNIS (PAIN POINTS)  */}
<section className="w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
<div className="max-w-7xl mx-auto">
<div className="text-center max-w-3xl mx-auto mb-space-2xl">
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-ember/10 text-ember font-label-sm text-label-sm font-bold mb-space-sm"><svg className="w-4 h-4 text-ember" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" x2="12" y1="9" y2="13"></line><line x1="12" x2="12.01" y1="17" y2="17"></line></svg><span className="">KENDALA KLASIK UMKM</span></div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight my-space-md leading-tight">
          Operasional yang berulang menghambat pertumbuhan bisnis Anda
        </h2>
<p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
          Waktu Anda terlalu berharga untuk dihabiskan hanya melayani chat yang menanyakan hal yang sama atau bingung memikirkan ide konten setiap hari.
        </p>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
{/*  Card 1  */}
<div className="bg-paper-white border border-carbon rounded-[24px] p-space-lg flex flex-col justify-between shadow-[4px_4px_0px_#000000] hover:-translate-y-1 transition-transform">
<div>
<div className="w-12 h-12 rounded-2xl bg-error-container border border-carbon flex items-center justify-center text-error mb-space-md">
<span className="material-symbols-outlined text-2xl">timer_off</span>
</div>
<span className="font-label-sm text-label-sm text-ember uppercase tracking-wider font-extrabold">Kehilangan Pembeli</span>
<h3 className="font-headline-sm text-headline-sm text-carbon mt-1 mb-space-sm">Respons Pelanggan yang Lambat</h3>
<p className="font-body-md text-body-md text-on-surface-variant">
              Keterlambatan membalas pesan berisiko menurunkan peluang penjualan hingga <strong className="text-carbon font-bold">70%</strong>. Pelanggan modern berpindah ke toko kompetitor jika tidak dibalas dalam hitungan menit.
            </p>
</div>
<div className="mt-space-lg pt-space-sm border-t border-carbon/20 flex items-center justify-between text-xs text-outline">
<span className="">Rata-rata respon manual: 45 menit</span>
<span className="material-symbols-outlined text-sm">trending_down</span>
</div>
</div>
{/*  Card 2  */}
<div className="bg-paper-white border border-carbon rounded-[24px] p-space-lg flex flex-col justify-between shadow-[4px_4px_0px_#000000] hover:-translate-y-1 transition-transform">
<div>
<div className="w-12 h-12 rounded-2xl bg-tertiary-fixed border border-carbon flex items-center justify-center text-tertiary mb-space-md">
<span className="material-symbols-outlined text-2xl">pending_actions</span>
</div>
<span className="font-label-sm text-label-sm text-tertiary uppercase tracking-wider font-extrabold">Engagement Anjlok</span>
<h3 className="font-headline-sm text-headline-sm text-carbon mt-1 mb-space-sm">Konten yang Tidak Konsisten</h3>
<p className="font-body-md text-body-md text-on-surface-variant">
              Aktivitas Instagram yang tidak teratur melemahkan kehadiran merek Anda di benak konsumen. Riset ide, pembuatan caption, dan hashtag menghabiskan jam kerja produktif Anda.
            </p>
</div>
<div className="mt-space-lg pt-space-sm border-t border-carbon/20 flex items-center justify-between text-xs text-outline">
<span className="">Algoritma menghukum akun pasif</span>
<span className="material-symbols-outlined text-sm">show_chart</span>
</div>
</div>
{/*  Card 3  */}
<div className="bg-paper-white border border-carbon rounded-[24px] p-space-lg flex flex-col justify-between shadow-[4px_4px_0px_#000000] hover:-translate-y-1 transition-transform">
<div>
<div className="w-12 h-12 rounded-2xl bg-sky-wash border border-carbon flex items-center justify-center text-primary mb-space-md">
<span className="material-symbols-outlined text-2xl">web_asset_off</span>
</div>
<span className="font-label-sm text-label-sm text-primary uppercase tracking-wider font-extrabold">Kredibilitas Rendah</span>
<h3 className="font-headline-sm text-headline-sm text-carbon mt-1 mb-space-sm">Kebutuhan Website Profesional</h3>
<p className="font-body-md text-body-md text-on-surface-variant">
              Pengembangan website sering menuntut biaya dan waktu yang tidak sedikit bagi UMKM. Tanpa katalog web yang kredibel, kepercayaan calon pembeli sering kali tersendat.
            </p>
</div>
<div className="mt-space-lg pt-space-sm border-t border-carbon/20 flex items-center justify-between text-xs text-outline">
<span className="">Biaya agency mahal &amp; rumit</span>
<span className="material-symbols-outlined text-sm">money_off</span>
</div>
</div>
</div>
</div>
</section>
{/*  4. SOLUSI UTAMA (TIGA FUNGSI OPERASIONAL)  */}
<section id="fitur" className="w-full bg-paper-white border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
<div className="max-w-7xl mx-auto">
<div className="flex flex-col md:flex-row md:items-end justify-between mb-space-2xl gap-space-md">
<div>
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-mint-pop text-carbon font-label-sm text-label-sm font-bold mb-space-sm"><svg className="w-3.5 h-3.5 text-carbon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg><span className="">FITUR UTAMA PERNAHGA</span></div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight max-w-2xl">
            Tiga fungsi operasional utama, dikelola dalam satu platform
          </h2>
</div>
<p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
          Semua alat otomasi terintegrasi langsung dengan WhatsApp Cloud API dan Meta Graph API resmi.
        </p>
</div>
<div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
{/*  Showcase Card 1: WhatsApp CS (Mint Pop tint)  */}
<div data-depth className="depth-card depth-feature bg-mint-pop/20 border border-carbon rounded-[32px] p-space-lg lg:p-space-xl flex flex-col justify-between shadow-[5px_5px_0px_#000000] relative overflow-hidden group">
<div className="absolute -right-6 -bottom-6 w-32 h-32 bg-mint-pop/40 rounded-full border border-carbon -z-0"></div>
<div className="relative z-10">
<div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-mint-pop border border-carbon text-carbon mb-space-md shadow-[2px_2px_0px_#000000]"><span className="material-symbols-outlined text-3xl">support_agent</span></div>
<div className="flex items-center gap-2 mb-space-xs">
<span className="bg-carbon text-paper-white text-xs font-bold px-2 py-0.5 rounded-full">Solusi 01</span>
<span className="font-label-sm text-label-sm text-on-surface-variant">WhatsApp 24/7</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-carbon mb-space-sm">
              Layanan Pelanggan WhatsApp Berbasis AI
            </h3>
<p className="font-body-md text-body-md text-on-surface-variant mb-space-md">
              Pega mempelajari katalog produk dan informasi bisnis Anda, kemudian menjawab pertanyaan pelanggan dengan bahasa yang natural dan sesuai identitas merek.
            </p>
<div className="bg-paper-white border border-carbon rounded-xl p-space-sm font-body-sm text-body-sm text-carbon space-y-1.5">
<div className="flex items-center justify-center gap-1 font-bold text-xs text-primary">
<span className="material-symbols-outlined text-sm">support_agent</span>
<span className="truncate">Human Takeover Otomatis</span>
</div>
<p className="text-xs text-on-surface-variant text-center leading-snug">
                Pertanyaan yang memerlukan keputusan manusia diteruskan ke tim Anda seketika.
              </p>
</div>
</div>
<div className="mt-space-lg relative z-10">
<span className="inline-flex items-center gap-1 font-label-md text-label-md text-carbon group-hover:translate-x-1 transition-transform cursor-pointer">
              Lihat contoh percakapan <span className="material-symbols-outlined text-base">arrow_forward</span>
</span>
</div>
</div>
{/*  Showcase Card 2: Instagram Auto Post (Lavender tint)  */}
<div data-depth className="depth-card depth-feature bg-lavender/30 border border-carbon rounded-[32px] p-space-lg lg:p-space-xl flex flex-col justify-between shadow-[5px_5px_0px_#000000] relative overflow-hidden group">
<div className="absolute -right-6 -bottom-6 w-32 h-32 bg-lavender/60 rounded-full border border-carbon -z-0"></div>
<div className="relative z-10">
<div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-lavender border border-carbon text-carbon mb-space-md shadow-[2px_2px_0px_#000000]">
<span className="material-symbols-outlined text-3xl">auto_fix_high</span>
</div>
<div className="flex items-center gap-2 mb-space-xs">
<span className="bg-carbon text-paper-white text-xs font-bold px-2 py-0.5 rounded-full">Solusi 02</span>
<span className="font-label-sm text-label-sm text-on-surface-variant">Social Media</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-carbon mb-space-sm">
              Otomasi Konten Instagram
            </h3>
<p className="font-body-md text-body-md text-on-surface-variant mb-space-md">
              Pega menyusun ide, copywriting caption, rekomendasi visual, dan jadwal publikasi mingguan tanpa membuat Anda kehabisan bahan konten.
            </p>
<div className="bg-paper-white border border-carbon rounded-xl p-space-sm font-body-sm text-body-sm text-carbon space-y-1.5">
<div className="flex items-center justify-center gap-1 font-bold text-xs text-voltage-violet">
<span className="material-symbols-outlined text-sm">check_circle</span>
<span className="truncate">One-Click Approval</span>
</div>
<p className="text-xs text-on-surface-variant text-center leading-snug">
                Tinjau dan setujui draf konten sebelum terbit otomatis ke akun Anda.
              </p>
</div>
</div>
<div className="mt-space-lg relative z-10">
<span className="inline-flex items-center gap-1 font-label-md text-label-md text-carbon group-hover:translate-x-1 transition-transform cursor-pointer">
              Eksplorasi modul konten <span className="material-symbols-outlined text-base">arrow_forward</span>
</span>
</div>
</div>
{/*  Showcase Card 3: Custom Business Website (Sky Wash tint)  */}
<div data-depth className="depth-card depth-feature bg-sky-wash border border-carbon rounded-[32px] p-space-lg lg:p-space-xl flex flex-col justify-between shadow-[5px_5px_0px_#000000] relative overflow-hidden group">
<div className="absolute -right-6 -bottom-6 w-32 h-32 bg-primary-fixed rounded-full border border-carbon -z-0"></div>
<div className="relative z-10">
<div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-electric-blue border border-carbon text-carbon mb-space-md shadow-[2px_2px_0px_#000000]">
<span className="material-symbols-outlined text-3xl">domain_verification</span>
</div>
<div className="flex items-center gap-2 mb-space-xs">
<span className="bg-carbon text-paper-white text-xs font-bold px-2 py-0.5 rounded-full">Solusi 03</span>
<span className="font-label-sm text-label-sm text-on-surface-variant">Web Terpadu</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-carbon mb-space-sm">
              Website Bisnis Kustom
            </h3>
<p className="font-body-md text-body-md text-on-surface-variant mb-space-md">
              Website dirancang sesuai kebutuhan identitas bisnis Anda dan langsung terhubung dengan asisten AI untuk menangkap leads dan pembeli baru.
            </p>
<div className="bg-paper-white border border-carbon rounded-xl p-space-sm font-body-sm text-body-sm text-carbon space-y-1.5">
<div className="flex items-center justify-center gap-1 font-bold text-xs text-primary">
<span className="material-symbols-outlined text-sm">sync</span>
<span className="truncate">Sinkronisasi Real-Time</span>
</div>
<p className="text-xs text-on-surface-variant text-center leading-snug">
                Pengunjung web langsung terhubung ke WA Anda tanpa putus obrolan.
              </p>
</div>
</div>
<div className="mt-space-lg relative z-10">
<span className="inline-flex items-center gap-1 font-label-md text-label-md text-carbon group-hover:translate-x-1 transition-transform cursor-pointer">
              Lihat sampel tampilan web <span className="material-symbols-outlined text-base">arrow_forward</span>
</span>
</div>
</div>
</div>
</div>
</section>
{/*  5. TENTANG PEGA (THE AI PERSONA & ARCHITECTURE)  */}
<section className="w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
<div className="max-w-7xl mx-auto">
<div className="bg-paper-white border border-carbon rounded-[36px] p-space-lg md:p-space-2xl shadow-[6px_6px_0px_#000000]">
<div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
<div className="lg:col-span-5 flex flex-col items-center text-center p-space-md bg-sunburst/20 border border-carbon rounded-[28px] relative">
<div className="w-24 h-24 rounded-full bg-mint-pop border-2 border-carbon overflow-hidden flex items-center justify-center shadow-[3px_3px_0px_#000000] mb-space-md">
<img src="/logo.png" alt="Pega AI" className="w-full h-full object-cover" />
</div>
<div className="inline-flex items-center gap-1 bg-carbon text-paper-white px-space-sm py-1 rounded-full text-xs font-bold mb-space-xs">
<span className="">●</span> VERIFIED AI WORKSPACE
            </div>
<h4 className="font-headline-md text-headline-md text-carbon">Kenalan dengan Pega</h4>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">
              Bukan chatbot kaku berbasis tombol 'Tekan 1, Tekan 2', melainkan representasi staf digital cerdas berdedikasi untuk bisnis Anda.
            </p>
<div className="w-full mt-space-md p-space-sm bg-paper-white border border-carbon rounded-2xl text-left">
<div className="flex items-center justify-between text-xs text-on-surface-variant mb-1">
<span className="">Model AI Terkonfigurasi</span>
<span className="font-bold text-carbon">Claude 3.5 &amp; GPT-4o</span>
</div>
<div className="w-full bg-soft-mist h-2 rounded-full overflow-hidden border border-carbon">
<div className="bg-mint-pop h-full w-[94%]"></div>
</div>
</div>
</div>
<div className="lg:col-span-7 flex flex-col">
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-lavender text-carbon font-label-sm text-label-sm font-bold w-fit mb-space-sm"><svg className="w-4 h-4 text-carbon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a8 8 0 0 0-8 8c0 3.1 1.8 5.8 4.4 7.1V19a2 2 0 0 0 2 2h3.2a2 2 0 0 0 2-2v-1.9c2.6-1.3 4.4-4 4.4-7.1a8 8 0 0 0-8-8z"></path><line x1="10" x2="14" y1="22" y2="22"></line></svg><span className="">ARSITEKTUR KHUSUS UMKM</span></div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-space-sm">
              Pega: asisten digital yang memahami bisnis Anda
            </h2>
<p className="font-body-lg text-body-md md:text-body-lg text-on-surface-variant mb-space-lg">
              Setiap akun memiliki workspace Pega yang terisolasi. Data bisnis Anda dipisahkan dari pengguna lain, dan Pega terus menyempurnakan respons berdasarkan interaksi dengan pelanggan Anda.
            </p>
{/*  3 Supporting Pillars  */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
<div className="p-space-sm bg-soft-mist/50 border border-carbon rounded-2xl">
<div className="w-8 h-8 rounded-lg bg-carbon text-paper-white flex items-center justify-center mb-space-xs font-bold text-sm">
                  1
                </div>
<h4 className="font-label-lg text-label-lg text-carbon mb-1">Isolasi Data Akun</h4>
<p className="font-body-sm text-body-sm text-on-surface-variant">
                  Enkripsi ketat end-to-end. Data katalog dan chat Anda tidak pernah dicampur atau dibagikan ke kompetitor.
                </p>
</div>
<div className="p-space-sm bg-soft-mist/50 border border-carbon rounded-2xl">
<div className="w-8 h-8 rounded-lg bg-carbon text-paper-white flex items-center justify-center mb-space-xs font-bold text-sm">
                  2
                </div>
<h4 className="font-label-lg text-label-lg text-carbon mb-1">Belajar Mandiri</h4>
<p className="font-body-sm text-body-sm text-on-surface-variant">
                  Semakin banyak pertanyaan terjawab, semakin pintar Pega mengenali variasi istilah dan pertanyaan pelanggan Anda.
                </p>
</div>
<div className="p-space-sm bg-soft-mist/50 border border-carbon rounded-2xl">
<div className="w-8 h-8 rounded-lg bg-carbon text-paper-white flex items-center justify-center mb-space-xs font-bold text-sm">
                  3
                </div>
<h4 className="font-label-lg text-label-lg text-carbon mb-1">Kendali Penuh</h4>
<p className="font-body-sm text-body-sm text-on-surface-variant">
                  Atur gaya bahasa sesuai persona: santai anak muda, ramah penuh emoji, atau profesional formal korporasi.
                </p>
</div>
</div>
</div>
</div>
</div>
</div>
</section>
{/*  6. CARA KERJA (3 LANGKAH)  */}
<section className="w-full bg-paper-white border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
<div className="max-w-7xl mx-auto">
<div className="text-center max-w-2xl mx-auto mb-space-2xl">
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-sunburst text-carbon font-label-sm text-label-sm font-bold mb-space-sm"><svg className="w-3.5 h-3.5 text-carbon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg><span className="">SETUP HANYA 15 MENIT</span></div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight">
          Mulai dalam tiga langkah
        </h2>
<p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
          Tanpa instalasi rumit, tanpa coding, dan tanpa perlu menyewa tim IT berpengalaman.
        </p>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-gutter relative">
{/*  Step 1  */}
<div className="bg-background border border-carbon rounded-[28px] p-space-lg shadow-[4px_4px_0px_#000000] relative">
<div className="absolute -top-4 left-6 px-space-sm py-0.5 bg-sunburst border border-carbon rounded-full font-headline-sm text-headline-sm text-carbon">
            01
          </div>
<div className="w-12 h-12 rounded-xl bg-paper-white border border-carbon flex items-center justify-center mb-space-md mt-space-xs">
<span className="material-symbols-outlined text-2xl text-carbon">upload_file</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-carbon mb-space-xs">
            Sampaikan Profil Bisnis Anda
          </h3>
<p className="font-body-md text-body-md text-on-surface-variant">
            Unggah katalog PDF, daftar harga produk, daftar FAQ umum, atau link website Anda. Tentukan nada bahasa yang diinginkan.
          </p>
</div>
{/*  Step 2  */}
<div className="bg-background border border-carbon rounded-[28px] p-space-lg shadow-[4px_4px_0px_#000000] relative">
<div className="absolute -top-4 left-6 px-space-sm py-0.5 bg-mint-pop border border-carbon rounded-full font-headline-sm text-headline-sm text-carbon">
            02
          </div>
<div className="w-12 h-12 rounded-xl bg-paper-white border border-carbon flex items-center justify-center mb-space-md mt-space-xs">
<span className="material-symbols-outlined text-2xl text-carbon">qr_code_scanner</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-carbon mb-space-xs">
            Hubungkan WhatsApp &amp; Instagram
          </h3>
<p className="font-body-md text-body-md text-on-surface-variant">
            Cukup scan QR code resmi API Meta WhatsApp Business dan sinkronkan akun Instagram Profesional Anda dengan beberapa klik aman.
          </p>
</div>
{/*  Step 3  */}
<div className="bg-background border border-carbon rounded-[28px] p-space-lg shadow-[4px_4px_0px_#000000] relative">
<div className="absolute -top-4 left-6 px-space-sm py-0.5 bg-sky-wash border border-carbon rounded-full font-headline-sm text-headline-sm text-carbon">
            03
          </div>
<div className="w-12 h-12 rounded-xl bg-paper-white border border-carbon flex items-center justify-center mb-space-md mt-space-xs">
<span className="material-symbols-outlined text-2xl text-carbon">dashboard_customize</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-carbon mb-space-xs">
            Pega Mulai Beroperasi
          </h3>
<p className="font-body-md text-body-md text-on-surface-variant">
            Pega langsung aktif membalas pertanyaan pembeli 24/7 dan menyiapkan draft postingan feed. Anda memantau seluruh performa via dashboard.
          </p>
</div>
</div>
<div className="mt-space-xl text-center">
<a className="inline-flex items-center gap-2 px-space-xl py-3 rounded-full border border-carbon bg-mint-pop text-carbon font-label-md text-label-md shadow-[3px_3px_0px_#000000] hover:bg-mint-pop/80 transition-all" href="#uji-coba">
<span className="">Coba Gratis Sekarang Tanpa Kartu Kredit</span>
<span className="material-symbols-outlined text-lg">check</span>
</a>
</div>
</div>
</section>
{/*  7. SOLUSI INDUSTRI  */}
<section id="solusi-industri" className="w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin">
<div className="max-w-7xl mx-auto">
<div className="text-center max-w-2xl mx-auto mb-space-2xl">
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-sky-wash text-carbon font-label-sm text-label-sm font-bold mb-space-sm"><svg className="w-4 h-4 text-carbon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg><span className="">ADAPTIF UNTUK SEMUA SEKTOR</span></div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight">
          Dirancang untuk beragam kebutuhan bisnis
        </h2>
<p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
          Skenario percakapan dan template konten yang telah disesuaikan dengan pola belanja konsumen Indonesia.
        </p>
</div>
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter"><div className="bg-paper-white border border-carbon rounded-[24px] p-space-md md:p-space-lg flex items-start gap-space-md shadow-[3px_3px_0px_#000000]"><div className="w-12 h-12 rounded-2xl bg-sunburst border border-carbon flex items-center justify-center shrink-0 text-carbon"><svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-2Z"></path><path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path></svg></div><div><h3 className="font-headline-sm text-headline-sm text-carbon mb-1">Toko Online &amp; Retail</h3><p className="font-body-sm text-body-sm text-on-surface-variant">Pertanyaan stok ukuran, warna, ongkir ekspedisi, dan konfirmasi bukti transfer dijawab instan. Tim Anda fokus packing barang.</p></div></div><div className="bg-paper-white border border-carbon rounded-[24px] p-space-md md:p-space-lg flex items-start gap-space-md shadow-[3px_3px_0px_#000000]"><div className="w-12 h-12 rounded-2xl bg-mint-pop border border-carbon flex items-center justify-center shrink-0 text-carbon"><svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"></path><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"></path><line x1="6" x2="6" y1="2" y2="4"></line><line x1="10" x2="10" y1="2" y2="4"></line><line x1="14" x2="14" y1="2" y2="4"></line></svg></div><div><h3 className="font-headline-sm text-headline-sm text-carbon mb-1">Kuliner dan Kafe</h3><p className="font-body-sm text-body-sm text-on-surface-variant">Reservasi meja, info menu best seller, promo hari ini, serta jam operasional tersaji otomatis saat jam sibuk antrian resto.</p></div></div><div className="bg-paper-white border border-carbon rounded-[24px] p-space-md md:p-space-lg flex items-start gap-space-md shadow-[3px_3px_0px_#000000]"><div className="w-12 h-12 rounded-2xl bg-lavender border border-carbon flex items-center justify-center shrink-0 text-carbon"><svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a7 7 0 0 0-7 7c0 4.4 7 13 7 13s7-8.6 7-13a7 7 0 0 0-7-7z"></path><circle cx="12" cy="9" r="2.5"></circle></svg></div><div><h3 className="font-headline-sm text-headline-sm text-carbon mb-1">Klinik &amp; Salon</h3><p className="font-body-sm text-body-sm text-on-surface-variant">Booking jadwal treatment dokter atau stylist terhubung kalender, lengkap dengan pengingat otomatis ke WhatsApp pasien.</p></div></div><div className="bg-paper-white border border-carbon rounded-[24px] p-space-md md:p-space-lg flex items-start gap-space-md shadow-[3px_3px_0px_#000000]"><div className="w-12 h-12 rounded-2xl bg-sky-wash border border-carbon flex items-center justify-center shrink-0 text-carbon"><svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg></div><div><h3 className="font-headline-sm text-headline-sm text-carbon mb-1">Jasa Profesional</h3><p className="font-body-sm text-body-sm text-on-surface-variant">Kualifikasi calon klien (leads), penjadwalan sesi konsultasi awal, hingga pengiriman company profile berlangsung rapi.</p></div></div><div className="bg-paper-white border border-carbon rounded-[24px] p-space-md md:p-space-lg flex items-start gap-space-md shadow-[3px_3px_0px_#000000]"><div className="w-12 h-12 rounded-2xl bg-tertiary-fixed border border-carbon flex items-center justify-center shrink-0 text-carbon"><svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"></path><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path><path d="m2 2 7.586 7.586"></path><circle cx="11" cy="11" r="2"></circle></svg></div><div><h3 className="font-headline-sm text-headline-sm text-carbon mb-1">Kreator &amp; Freelancer</h3><p className="font-body-sm text-body-sm text-on-surface-variant">Otomatis kirim rate card dan portofolio bagi klien yang bertanya di DM Instagram atau chat WhatsApp, tanpa memecah fokus berkarya.</p></div></div><div className="bg-carbon border border-carbon rounded-[24px] p-space-md md:p-space-lg flex items-center justify-between text-paper-white shadow-[3px_3px_0px_#ffd731]"><div><h3 className="font-headline-sm text-headline-sm text-paper-white mb-1">Industri Anda Lainnya?</h3><p className="font-body-sm text-body-sm text-soft-mist">Pega bisa dikustomisasi untuk model alur bisnis apa pun.</p></div><a className="w-10 h-10 rounded-full bg-sunburst text-carbon border border-carbon flex items-center justify-center shrink-0 hover:scale-105 transition-transform" href="#konsultasi"><span className="material-symbols-outlined">north_east</span></a></div></div>
</div>
</section>
{/*  8. PAKET BERLANGGANAN (PRICING)  */}
<section className="w-full bg-paper-white border-b border-carbon py-space-2xl px-margin-sm lg:px-margin" id="harga">
<div className="max-w-7xl mx-auto">
<div className="text-center max-w-2xl mx-auto mb-space-2xl">
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-mint-pop text-carbon font-label-sm text-label-sm font-bold mb-space-sm"><svg className="w-3.5 h-3.5 text-carbon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg><span className="">INVESTASI TERJANGKAU</span></div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight">
          Paket transparan sesuai skala bisnis Anda
        </h2>
<p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
          Uji coba gratis 3 hari pada seluruh paket. Berhenti berlangganan kapan saja tanpa ikatan komitmen jangka panjang.
        </p>
</div>
<div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-stretch">
{/*  Tier 1: Starter  */}
<div data-depth className="depth-card bg-background border border-carbon rounded-[32px] p-space-lg flex flex-col justify-between shadow-[4px_4px_0px_#000000]">
<div>
<div className="flex items-center justify-between mb-space-sm">
<span className="font-headline-md text-headline-md text-carbon">Starter</span>
<span className="px-space-sm py-0.5 rounded-full border border-carbon bg-paper-white font-label-sm text-label-sm text-on-surface-variant">Solopreneur</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
              Sempurna untuk pelaku usaha perorangan yang baru mulai mengotomasi layanan chat.
            </p>
<div className="mb-space-lg pb-space-sm border-b border-carbon/20">
<span className="font-display-lg text-display-lg-mobile md:text-display-lg text-carbon">150k</span>
<span className="font-label-md text-label-md text-on-surface-variant">/ bulan</span>
</div>
<ul className="space-y-space-xs font-body-sm text-body-sm text-carbon mb-space-lg">
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-mint-pop font-bold text-lg">check_circle</span>
<span className="">Hingga <strong>1.000 percakapan</strong> / bulan</span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-mint-pop font-bold text-lg">check_circle</span>
<span className="">1 Nomor WhatsApp Bisnis</span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-mint-pop font-bold text-lg">check_circle</span>
<span className="">Publikasi otomatis konten teks IG</span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-mint-pop font-bold text-lg">check_circle</span>
<span className="">Mode Human Takeover dasar</span>
</li>
</ul>
</div>
<a className="w-full text-center py-3 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md hover:bg-soft-mist transition-colors shadow-[2px_2px_0px_#000000]" href="/register">
            Mulai Uji Coba Gratis 3 Hari
          </a>
</div>
{/*  Tier 2: Pro (Paling Populer)  */}
<div data-depth className="depth-card depth-popular bg-sunburst/20 border-2 border-carbon rounded-[32px] p-space-lg flex flex-col justify-between shadow-[8px_8px_0px_#000000] relative lg:-translate-y-2">
{/*  Populer Badge  */}
<div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-space-md py-1 rounded-full border border-carbon bg-sunburst text-carbon font-label-sm text-label-sm uppercase tracking-wider font-extrabold shadow-[2px_2px_0px_#000000]"><span className="inline-flex items-center gap-1.5"><svg className="w-3.5 h-3.5 text-carbon fill-current stroke-carbon" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg><span className="">PALING POPULER UMKM</span></span></div>
<div>
<div className="flex items-center justify-between mb-space-sm mt-space-xs">
<span className="font-headline-md text-headline-md text-carbon">Pro</span>
<span className="px-space-sm py-0.5 rounded-full border border-carbon bg-mint-pop font-label-sm text-label-sm text-carbon font-bold">Terlaris</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
              Pilihan ideal bagi toko dan brand berkembang yang butuh tim otomatis komplit.
            </p>
<div className="mb-space-lg pb-space-sm border-b border-carbon/20">
<span className="font-display-lg text-display-lg-mobile md:text-display-lg text-carbon">350k</span>
<span className="font-label-md text-label-md text-on-surface-variant">/ bulan</span>
</div>
<ul className="space-y-space-xs font-body-sm text-body-sm text-carbon mb-space-lg">
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-secondary font-bold text-lg">check_circle</span>
<span className=""><strong>5.000 percakapan</strong> AI tingkat lanjut</span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-secondary font-bold text-lg">check_circle</span>
<span className="">WhatsApp + Instagram Auto Post</span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-secondary font-bold text-lg">check_circle</span>
<span className="">Publikasi gambar dan carousel feed</span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-secondary font-bold text-lg">check_circle</span>
<span className="">Akses pembuatan <strong>Website Kustom</strong></span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-secondary font-bold text-lg">check_circle</span>
<span className="">Prioritas respon AI &lt; 1 detik</span>
</li>
</ul>
</div>
<a className="w-full text-center py-3.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-electric-blue hover:text-carbon transition-colors shadow-[3px_3px_0px_#000000]" href="/register">
            Mulai Uji Coba Gratis 3 Hari
          </a>
</div>
{/*  Tier 3: Enterprise  */}
<div data-depth className="depth-card bg-background border border-carbon rounded-[32px] p-space-lg flex flex-col justify-between shadow-[4px_4px_0px_#000000]">
<div>
<div className="flex items-center justify-between mb-space-sm">
<span className="font-headline-md text-headline-md text-carbon">Enterprise</span>
<span className="px-space-sm py-0.5 rounded-full border border-carbon bg-paper-white font-label-sm text-label-sm text-on-surface-variant">Custom</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
              Kebutuhan volume tinggi, multi-cabang, dan kustomisasi alur bisnis kompleks.
            </p>
<div className="mb-space-lg pb-space-sm border-b border-carbon/20">
<span className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon">Kustom</span>
<span className="font-label-md text-label-md text-on-surface-variant block">Sesuai kebutuhan spesifik</span>
</div>
<ul className="space-y-space-xs font-body-sm text-body-sm text-carbon mb-space-lg">
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-mint-pop font-bold text-lg">check_circle</span>
<span className="">Percakapan tanpa batas (Unlimited)</span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-mint-pop font-bold text-lg">check_circle</span>
<span className="">Multi-nomor WhatsApp &amp; Multi-akun IG</span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-mint-pop font-bold text-lg">check_circle</span>
<span className="">Integrasi API CRM / ERP khusus</span>
</li>
<li className="flex items-center gap-2">
<span className="material-symbols-outlined text-mint-pop font-bold text-lg">check_circle</span>
<span className="">Dedicated Account Manager &amp; SLA 99.9%</span>
</li>
</ul>
</div>
<a className="w-full text-center py-3 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md hover:bg-soft-mist transition-colors shadow-[2px_2px_0px_#000000]" href="#kontak">
            Hubungi Tim Kami
          </a>
</div>
</div>
</div>
</section>
{/*  9. PERTANYAAN YANG SERING DIAJUKAN (FAQ ACCORDION)  */}
<section className="w-full bg-background border-b border-carbon py-space-2xl px-margin-sm lg:px-margin" id="faq">
<div className="max-w-4xl mx-auto">
<div className="text-center mb-space-2xl">
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-paper-white text-carbon font-label-sm text-label-sm font-bold mb-space-sm"><svg className="w-4 h-4 text-carbon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" x2="12.01" y1="17" y2="17"></line></svg><span className="">PANDUAN LENGKAP</span></div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight">
          Pertanyaan yang sering diajukan
        </h2>
<p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
          Hal mendasar yang sering ditanyakan oleh pengusaha sebelum bergabung bersama PernahGa.
        </p>
</div>
{/*  Accordion List  */}
<div className="space-y-space-md" id="faq-container">
<FAQItem key={0} question="Berapa lama proses aktivasi setelah mendaftar?" answer="Setelah mendaftar, Anda akan langsung menerima email konfirmasi. Proses onboarding Pega membutuhkan waktu rata-rata 15 menit: unggah katalog produk, atur nomor WhatsApp, dan Pega siap aktif membalas pelanggan. Tidak ada instalasi teknis yang diperlukan." />
<FAQItem key={1} question="Bagaimana cara Pega mempelajari produk bisnis saya?" answer="Caranya sangat mudah. Anda cukup mengunggah katalog PDF, link website, dokumen FAQ produk, atau cukup ketik poin-poin penjelasan penting di dashboard. Pega akan memproses dan memahami data tersebut dalam hitungan detik. Anda juga dapat memperbarui informasi stok kapan saja." />
<FAQItem key={2} question="Apakah publikasi Instagram dapat berjalan sepenuhnya otomatis?" answer="Ya, bisa! Tersedia dua mode: mode semi-otomatis (draf dibuatkan oleh AI, Anda mengklik Setujui sebelum tayang) atau mode autopilot penuh di mana jadwal yang telah Anda tentukan akan otomatis terposting langsung ke akun Instagram Bisnis Anda." />
<FAQItem key={3} question="Bagaimana keamanan data pelanggan dan bisnis saya?" answer="Privasi Anda adalah prioritas utama. Seluruh data chat, daftar produk, dan informasi pelanggan disimpan dalam ruang kerja terisolasi (isolated tenant) dengan enkripsi AES-256 standar perbankan. Data Anda tidak pernah digunakan untuk melatih AI bagi bisnis lain." />
<FAQItem key={4} question="Apakah ada kontrak komitmen jangka panjang?" answer="Tidak ada kontrak mengikat. Anda dapat berlangganan secara bulanan dan bebas membatalkan atau mengubah paket kapan pun tanpa biaya penalti tersembunyi." />
</div>
</div>
</section>
{/*  10. CTA PENUTUP (FINAL BANNER)  */}
<section className="w-full bg-lavender px-margin-sm lg:px-margin py-space-2xl relative overflow-hidden" id="uji-coba">
<div className="max-w-5xl mx-auto bg-paper-white border-2 border-carbon rounded-[36px] p-space-lg md:p-space-2xl text-center relative shadow-[8px_8px_0px_#000000]">
{/*  Decorative Badges  */}
<div className="inline-flex items-center gap-2 px-space-md py-1.5 rounded-full border border-carbon bg-sunburst text-carbon font-label-sm text-label-sm uppercase tracking-wider mb-space-md font-bold"><svg className="w-3.5 h-3.5 text-carbon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg><span className="">3 HARI FULL AKSES BEBAS BIAYA</span></div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight max-w-3xl mx-auto my-space-md leading-tight">
        Tingkatkan efisiensi operasional bisnis Anda mulai hari ini
      </h2>
<p className="font-body-lg text-body-md md:text-body-lg text-on-surface-variant max-w-2xl mx-auto mb-space-xl">
        Coba PernahGa selama 3 hari tanpa biaya dan nilai langsung dampaknya pada waktu dan produktivitas tim Anda.
      </p>
<div className="flex flex-col sm:flex-row items-center justify-center gap-space-md">
<a className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-space-xl py-4 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-lg hover:bg-electric-blue hover:text-carbon transition-all shadow-[4px_4px_0px_#55db9c]" href="/register">
<span className="">Mulai Uji Coba Gratis 3 Hari</span>
<span className="material-symbols-outlined text-xl">arrow_forward</span>
</a>
<a className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-space-lg py-4 rounded-full border border-carbon bg-paper-white text-carbon font-label-lg text-label-lg hover:bg-soft-mist transition-all shadow-[2px_2px_0px_#000000]" href="https://wa.me/6281288887654" rel="noopener noreferrer" target="_blank">
<span className="material-symbols-outlined text-xl text-mint-pop">forum</span>
<span className="">Tanya CS WhatsApp</span>
</a>
</div>
<div className="mt-space-lg flex flex-wrap items-center justify-center gap-space-md text-xs text-on-surface-variant font-label-sm">
<span className="flex items-center gap-1">✓ Tanpa Kartu Kredit</span>
<span className="flex items-center gap-1">✓ Setup 15 Menit</span>
<span className="flex items-center gap-1">✓ Bantuan Onboarding Tim Teknis</span>
</div>
</div>
</section>
</DepthSurface>
</main>
<Footer />
    </>
  );
}
