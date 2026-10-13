"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Page() {
  return (
    <>
<Navbar />
<main className="pt-20 w-full pt-20 bg-surface min-h-[calc(100vh-20rem)]"><div className="flex flex-col w-full">
{/*  SECTION HERO BLOG  */}
<section className="w-full px-margin-sm md:px-margin py-space-xl border-b border-carbon bg-paper-white relative overflow-hidden">
<div className="w-full max-w-7xl mx-auto flex flex-col items-start gap-space-md">
{/*  Pill Badge  */}
<div className="inline-flex items-center gap-2 bg-mint-pop border border-carbon px-space-md py-1.5 rounded-full shadow-[2px_2px_0px_#000000]">
<svg className="w-4 h-4 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
</svg>
<span className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">WAWASAN BISNIS &amp; EDUKASI PASAR</span>
</div>
{/*  Main Heading Display  */}
<h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-carbon uppercase tracking-tight max-w-5xl my-space-md md:my-space-lg leading-tight md:leading-tight">
        STRATEGI PRAKTIS &amp; WAWASAN OTOMASI BISNIS UMKM
      </h1>
{/*  Subheadline  */}
<p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl">
        Kupas tuntas strategi meningkatkan konversi WhatsApp, konsistensi konten Instagram, dan implementasi kecerdasan buatan untuk menghemat ratusan jam kerja setiap bulan.
      </p>
{/*  Search Bar Sticker Pill  */}
<div className="w-full max-w-2xl mt-space-sm relative">
<form className="flex items-center w-full bg-paper-white border border-carbon rounded-full p-1.5 shadow-[3px_3px_0px_#000000] focus-within:shadow-[4px_4px_0px_#000000] transition-shadow">
<div className="pl-4 pr-2 text-carbon">
<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
<circle cx="11" cy="11" r="8"></circle>
<line x1="21" x2="16.65" y1="21" y2="16.65"></line>
</svg>
</div>
<input className="w-full bg-transparent font-body-md text-body-md text-carbon placeholder:text-outline focus:outline-none py-2" placeholder="Cari topik: WhatsApp API, copywriting Instagram, prompt AI..." type="text" />
<button className="shrink-0 bg-carbon text-paper-white font-label-md text-label-md px-space-lg py-2.5 rounded-full border border-carbon hover:bg-on-surface-variant transition-colors" type="submit">
            Cari Artikel
          </button>
</form>
</div>
{/*  Category Filter Pills  */}
<div className="flex flex-wrap items-center gap-space-xs pt-space-sm">
<button className="px-space-md py-2 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md shadow-[2px_2px_0px_#000000] transition-transform hover:-translate-y-0.5">
          Semua Topik
        </button>
<button className="px-space-md py-2 rounded-full border border-carbon bg-lavender text-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000000] hover:bg-paper-white transition-all hover:-translate-y-0.5">
          WhatsApp Marketing
        </button>
<button className="px-space-md py-2 rounded-full border border-carbon bg-sunburst text-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000000] hover:bg-paper-white transition-all hover:-translate-y-0.5">
          Instagram Growth
        </button>
<button className="px-space-md py-2 rounded-full border border-carbon bg-mint-pop text-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000000] hover:bg-paper-white transition-all hover:-translate-y-0.5">
          AI untuk Bisnis
        </button>
<button className="px-space-md py-2 rounded-full border border-carbon bg-sky-wash text-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000000] hover:bg-paper-white transition-all hover:-translate-y-0.5">
          Studi Kasus UMKM
        </button>
</div>
</div>
</section>
{/*  SECTION FEATURED ARTICLE (Horizontal Hero Card)  */}
<section className="w-full px-margin-sm md:px-margin py-space-xl bg-surface">
<div className="w-full max-w-7xl mx-auto">
<article className="w-full bg-paper-white border border-carbon rounded-lg p-space-lg md:p-space-xl shadow-[4px_4px_0px_#000000] flex flex-col lg:flex-row gap-space-xl items-center relative overflow-hidden group">
{/*  Left Content  */}
<div className="flex-1 flex flex-col items-start gap-space-md">
<div className="flex flex-wrap items-center gap-space-xs">
<span className="inline-flex items-center gap-1.5 bg-sunburst text-carbon font-label-sm text-label-sm px-space-sm py-1 rounded-full border border-carbon uppercase tracking-wider">
<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
</svg>
              Artikel Unggulan Minggu Ini
            </span>
<span className="bg-mint-pop text-carbon font-label-sm text-label-sm px-space-sm py-1 rounded-full border border-carbon uppercase tracking-wider">
              AI untuk Bisnis
            </span>
</div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon hover:text-primary transition-colors tracking-tight my-space-sm md:my-space-md leading-tight md:leading-snug">
            Mengenal Pega: Cara Asisten AI Melayani Ratusan Chat WhatsApp Sekaligus Layaknya CS Profesional
          </h2>
<p className="font-body-md text-body-md text-on-surface-variant line-clamp-3">
            Bagaimana integrasi Meta Cloud API resmi dan knowledge base dinamis memungkinkan UMKM membalas pesan dalam 3 detik tanpa risiko nomor terblokir serta melayani negosiasi real-time.
          </p>
<div className="flex flex-wrap items-center gap-gutter text-on-surface-variant font-label-md text-label-md pt-space-xs border-t border-carbon/10 w-full">
<div className="flex items-center gap-2">
<span className="w-7 h-7 rounded-full bg-lavender border border-carbon flex items-center justify-center font-bold text-xs text-carbon">PG</span>
<span className="text-carbon font-bold">Tim Riset PernahGa</span>
</div>
<div className="flex items-center gap-1.5 text-body-sm">
<svg className="w-4 h-4 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<rect height="18" rx="2" ry="2" width="18" x="3" y="4"></rect>
<line x1="16" x2="16" y1="2" y2="6"></line>
<line x1="8" x2="8" y1="2" y2="6"></line>
<line x1="3" x2="21" y1="10" y2="10"></line>
</svg>
<span className="">18 April 2026</span>
</div>
<div className="flex items-center gap-1.5 text-body-sm">
<svg className="w-4 h-4 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="10"></circle>
<polyline points="12 6 12 12 16 14"></polyline>
</svg>
<span className="">5 menit baca</span>
</div>
<a className="ml-auto inline-flex items-center gap-1.5 text-carbon font-label-md text-label-md hover:translate-x-1 transition-transform" href="#">
              Baca Selengkapnya
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
<line x1="5" x2="19" y1="12" y2="12"></line>
<polyline points="12 5 19 12 12 19"></polyline>
</svg>
</a>
</div>
</div>
{/*  Right Simulation Visual Sticker Container  */}
<div className="w-full lg:w-[440px] shrink-0 bg-sky-wash border border-carbon rounded-lg p-space-md flex flex-col gap-space-sm relative">
{/*  Header Status Card  */}
<div className="flex items-center justify-between bg-paper-white border border-carbon rounded-full px-space-md py-2">
<div className="flex items-center gap-2">
<span className="w-2.5 h-2.5 rounded-full bg-mint-pop border border-carbon animate-pulse"></span>
<span className="font-label-sm text-label-sm text-carbon uppercase">Meta Cloud API Aktif</span>
</div>
<span className="font-label-sm text-label-sm text-carbon bg-sunburst px-2 py-0.5 rounded-full border border-carbon">SLA 1.8 dtk</span>
</div>
{/*  Chat Simulator Screen  */}
<div className="flex flex-col gap-3 py-2">
{/*  Bubble Customer  */}
<div className="self-start max-w-[85%] bg-paper-white border border-carbon rounded-2xl rounded-tl-none p-3 shadow-[2px_2px_0px_#000000]">
<p className="font-body-sm text-body-sm text-carbon leading-snug">
                Halo min, mau tanya kemeja linen warna sage size XL ready pengiriman instan ke Tebet?
              </p>
<span className="text-[10px] text-outline mt-1 block">14:02 WIB</span>
</div>
{/*  Bubble AI Agent  */}
<div className="self-end max-w-[90%] bg-mint-pop border border-carbon rounded-2xl rounded-tr-none p-3 shadow-[2px_2px_0px_#000000]">
<div className="flex items-center gap-1.5 mb-1">
<span className="font-label-sm text-[11px] bg-carbon text-paper-white px-1.5 py-0.5 rounded-full leading-none">Pega AI CS</span>
<span className="text-[10px] text-carbon font-semibold">• 1.8s response</span>
</div>
<p className="font-body-sm text-body-sm text-carbon leading-snug">
                Halo Kak! Kemeja Linen Sage XL ready 3 pcs di gudang Tebet. Bisa langsung dikirim GoSend/GrabExpress sebelum jam 16.00 WIB. Mau dikirim hari ini?
              </p>
<div className="flex items-center justify-between mt-2 pt-1 border-t border-carbon/20">
<span className="text-[10px] text-carbon font-bold">Akurasi Stok: 99.4%</span>
<svg className="w-3.5 h-3.5 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
<polyline points="20 6 9 17 4 12"></polyline>
</svg>
</div>
</div>
</div>
{/*  Sticker Metric Overlay Badge  */}
<div className="bg-paper-white border border-carbon rounded-full px-3 py-1.5 flex items-center justify-around shadow-[2px_2px_0px_#000000]">
<span className="font-label-sm text-label-sm text-carbon font-bold">0 Terblokir</span>
<span className="text-carbon">/</span>
<span className="font-label-sm text-label-sm text-carbon font-bold">350+ Chat / Jam</span>
<span className="text-carbon">/</span>
<span className="font-label-sm text-label-sm text-carbon font-bold">Anti-Halusinasi</span>
</div>
</div>
</article>
</div>
</section>
{/*  MAIN TWO-COLUMN CONTENT GRID: ARTICLES (LEFT) & STICKY SIDEBAR (RIGHT)  */}
<section className="w-full px-margin-sm md:px-margin py-space-xl bg-surface">
<div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
{/*  LEFT COLUMN: ARTICLE CARDS & PAGINATION (8 COLS)  */}
<div className="lg:col-span-8 flex flex-col gap-space-lg">
<div className="flex items-center justify-between pb-space-sm border-b border-carbon">
<h3 className="font-headline-md text-headline-md text-carbon tracking-tight">Artikel Edukasi Terkini</h3>
<span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-space-sm py-1 rounded-full border border-carbon">
            Menampilkan 4 dari 28 Panduan
          </span>
</div>
{/*  Grid 2-Kolom untuk Kartu Artikel  */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
{/*  Kartu 1: WhatsApp Marketing  */}
<article className="bg-paper-white border border-carbon rounded-lg p-space-lg flex flex-col justify-between shadow-[3px_3px_0px_#000000] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_#000000] transition-all">
<div className="flex flex-col items-start gap-space-sm">
<div className="flex items-center justify-between w-full">
<span className="bg-lavender text-carbon font-label-sm text-label-sm px-space-sm py-1 rounded-full border border-carbon uppercase tracking-wider">
                  WhatsApp Marketing
                </span>
<button aria-label="Simpan artikel" className="text-carbon hover:text-primary">
<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
</svg>
</button>
</div>
{/*  Graphic / Thumbnail Sticker Element  */}
<div className="w-full h-36 bg-sky-wash border border-carbon rounded-DEFAULT flex items-center justify-center p-3 relative overflow-hidden">
<div className="flex flex-col gap-1.5 w-full">
<div className="bg-paper-white border border-carbon p-2 rounded-lg text-xs font-semibold text-carbon flex items-center justify-between">
<span className="">Auto-Routing Malam Hari</span>
<span className="bg-mint-pop text-carbon px-1.5 py-0.5 rounded text-[10px] border border-carbon">Aktif</span>
</div>
<div className="bg-lavender border border-carbon p-2 rounded-lg text-xs font-semibold text-carbon flex items-center justify-between">
<span className="">Smart FAQ Response</span>
<span className="text-[10px]">0.4 dtk</span>
</div>
</div>
</div>
<h4 className="font-headline-sm text-headline-sm text-carbon leading-snug hover:text-primary transition-colors">
<a href="#" className="">Cara Menjawab Chat Pelanggan 24/7 Tanpa Begadang: Panduan Alur Otomasi WhatsApp</a>
</h4>
<p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3">
                Strategi menyusun FAQ cerdas dan auto-routing pertanyaan sensitif agar pembeli tidak lari ke kompetitor saat malam hari.
              </p>
</div>
<div className="flex items-center justify-between pt-space-md mt-space-md border-t border-carbon/15 w-full">
<span className="flex items-center gap-1.5 text-xs text-on-surface-variant font-label-sm">
<svg className="w-3.5 h-3.5 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="10"></circle>
<polyline points="12 6 12 12 16 14"></polyline>
</svg>
                4 menit baca
              </span>
<a className="font-label-sm text-label-sm text-carbon flex items-center gap-1 hover:underline" href="#">
                Baca Panduan
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<line x1="5" x2="19" y1="12" y2="12"></line>
<polyline points="12 5 19 12 12 19"></polyline>
</svg>
</a>
</div>
</article>
{/*  Kartu 2: Instagram Growth  */}
<article className="bg-paper-white border border-carbon rounded-lg p-space-lg flex flex-col justify-between shadow-[3px_3px_0px_#000000] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_#000000] transition-all">
<div className="flex flex-col items-start gap-space-sm">
<div className="flex items-center justify-between w-full">
<span className="bg-sunburst text-carbon font-label-sm text-label-sm px-space-sm py-1 rounded-full border border-carbon uppercase tracking-wider">
                  Instagram Growth
                </span>
<button aria-label="Simpan artikel" className="text-carbon hover:text-primary">
<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
</svg>
</button>
</div>
{/*  Graphic / Schedule Matrix Simulation  */}
<div className="w-full h-36 bg-surface-container border border-carbon rounded-DEFAULT p-3 flex flex-col justify-between relative overflow-hidden">
<div className="flex justify-between items-center text-[11px] font-bold text-carbon">
<span className="">WAKTU PRIME AUDIENS F&amp;B</span>
<span className="bg-sunburst px-1.5 py-0.5 rounded border border-carbon">2026 DATA</span>
</div>
<div className="grid grid-cols-4 gap-1 text-center font-bold text-xs">
<div className="bg-paper-white border border-carbon py-1 rounded">11:30</div>
<div className="bg-mint-pop border border-carbon py-1 rounded">12:45</div>
<div className="bg-paper-white border border-carbon py-1 rounded">17:15</div>
<div className="bg-sunburst border border-carbon py-1 rounded">19:30</div>
</div>
<div className="text-[11px] text-on-surface-variant flex items-center gap-1">
<span className="w-2 h-2 rounded-full bg-mint-pop border border-carbon"></span>
                  Kalender Auto-Pilot PernahGa Terintegrasi
                </div>
</div>
<h4 className="font-headline-sm text-headline-sm text-carbon leading-snug hover:text-primary transition-colors">
<a href="#" className="">Jadwal Posting Instagram Terbaik untuk Bisnis F&amp;B &amp; Fashion Lokal di 2026</a>
</h4>
<p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3">
                Menganalisis pola interaksi audiens Indonesia dan bagaimana kalender konten otomatis menjaga engagement akun tetap tinggi.
              </p>
</div>
<div className="flex items-center justify-between pt-space-md mt-space-md border-t border-carbon/15 w-full">
<span className="flex items-center gap-1.5 text-xs text-on-surface-variant font-label-sm">
<svg className="w-3.5 h-3.5 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="10"></circle>
<polyline points="12 6 12 12 16 14"></polyline>
</svg>
                6 menit baca
              </span>
<a className="font-label-sm text-label-sm text-carbon flex items-center gap-1 hover:underline" href="#">
                Baca Panduan
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<line x1="5" x2="19" y1="12" y2="12"></line>
<polyline points="12 5 19 12 12 19"></polyline>
</svg>
</a>
</div>
</article>
{/*  Kartu 3: AI untuk Bisnis  */}
<article className="bg-paper-white border border-carbon rounded-lg p-space-lg flex flex-col justify-between shadow-[3px_3px_0px_#000000] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_#000000] transition-all">
<div className="flex flex-col items-start gap-space-sm">
<div className="flex items-center justify-between w-full">
<span className="bg-mint-pop text-carbon font-label-sm text-label-sm px-space-sm py-1 rounded-full border border-carbon uppercase tracking-wider">
                  AI untuk Bisnis
                </span>
<button aria-label="Simpan artikel" className="text-carbon hover:text-primary">
<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
</svg>
</button>
</div>
{/*  Graphic / Guardrails Visual  */}
<div className="w-full h-36 bg-lavender border border-carbon rounded-DEFAULT p-3 flex flex-col justify-between relative overflow-hidden">
<div className="bg-paper-white border border-carbon px-2.5 py-1.5 rounded-full flex items-center justify-between text-xs font-bold text-carbon">
<span className="">Isolasi Sandbox Database Toko</span>
<svg className="w-3.5 h-3.5 text-mint-pop" fill="currentColor" viewBox="0 0 24 24">
<path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"></path>
</svg>
</div>
<div className="bg-paper-white/80 border border-carbon p-2 rounded text-[11px] text-carbon font-mono">
                  Input: "Katalog_April_2026.pdf"<br />
                  Status: Strict Guardrails ON
                </div>
<div className="text-[10px] text-carbon font-semibold">Tingkat Kesalahan Stok: 0.00%</div>
</div>
<h4 className="font-headline-sm text-headline-sm text-carbon leading-snug hover:text-primary transition-colors">
<a href="#" className="">Mencegah Halusinasi AI: Cara Mengisolasi Data Katalog Toko Agar Jawaban Pega Tetap Akurat</a>
</h4>
<p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3">
                Penerapan guardrails dan integrasi data PDF katalog untuk meminimalisir salah sebut stok dan harga saat interaksi dinamis.
              </p>
</div>
<div className="flex items-center justify-between pt-space-md mt-space-md border-t border-carbon/15 w-full">
<span className="flex items-center gap-1.5 text-xs text-on-surface-variant font-label-sm">
<svg className="w-3.5 h-3.5 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="10"></circle>
<polyline points="12 6 12 12 16 14"></polyline>
</svg>
                5 menit baca
              </span>
<a className="font-label-sm text-label-sm text-carbon flex items-center gap-1 hover:underline" href="#">
                Baca Panduan
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<line x1="5" x2="19" y1="12" y2="12"></line>
<polyline points="12 5 19 12 12 19"></polyline>
</svg>
</a>
</div>
</article>
{/*  Kartu 4: Studi Kasus UMKM  */}
<article className="bg-paper-white border border-carbon rounded-lg p-space-lg flex flex-col justify-between shadow-[3px_3px_0px_#000000] hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_#000000] transition-all">
<div className="flex flex-col items-start gap-space-sm">
<div className="flex items-center justify-between w-full">
<span className="bg-sky-wash text-carbon font-label-sm text-label-sm px-space-sm py-1 rounded-full border border-carbon uppercase tracking-wider">
                  Studi Kasus UMKM
                </span>
<button aria-label="Simpan artikel" className="text-carbon hover:text-primary">
<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
</svg>
</button>
</div>
{/*  Graphic / Result Metric Box  */}
<div className="w-full h-36 bg-mint-pop border border-carbon rounded-DEFAULT p-3 flex flex-col justify-between relative overflow-hidden">
<div className="flex items-center justify-between">
<span className="text-[11px] font-bold text-carbon">BUTIK ZAHRA JAKARTA</span>
<span className="bg-paper-white text-carbon text-[10px] px-1.5 py-0.5 rounded border border-carbon font-bold">VERIFIED CASE</span>
</div>
<div className="flex items-baseline justify-around">
<div className="text-center">
<span className="font-headline-md text-headline-md text-carbon leading-none">2 Jam → 1 Mnt</span>
<span className="block text-[10px] text-carbon font-bold mt-1">Respons Chat</span>
</div>
<div className="text-center">
<span className="font-headline-md text-headline-md text-carbon leading-none">+35%</span>
<span className="block text-[10px] text-carbon font-bold mt-1">Omset Bulanan</span>
</div>
</div>
<div className="text-[10px] text-carbon font-semibold text-center border-t border-carbon/20 pt-1">
                  1,400+ Chat Dikonversi Tanpa Admin Tambahan
                </div>
</div>
<h4 className="font-headline-sm text-headline-sm text-carbon leading-snug hover:text-primary transition-colors">
<a href="#" className="">Kisah Sukses Butik Zahra: Menurunkan Waktu Respons dari 2 Jam ke 1 Menit &amp; Meningkatkan Omset 35%</a>
</h4>
<p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3">
                Bagaimana automasi checkout cepat dan manajemen lead WhatsApp melipatgandakan closing rate toko online pakaian muslim.
              </p>
</div>
<div className="flex items-center justify-between pt-space-md mt-space-md border-t border-carbon/15 w-full">
<span className="flex items-center gap-1.5 text-xs text-on-surface-variant font-label-sm">
<svg className="w-3.5 h-3.5 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="10"></circle>
<polyline points="12 6 12 12 16 14"></polyline>
</svg>
                7 menit baca
              </span>
<a className="font-label-sm text-label-sm text-carbon flex items-center gap-1 hover:underline" href="#">
                Baca Studi Kasus
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
<line x1="5" x2="19" y1="12" y2="12"></line>
<polyline points="12 5 19 12 12 19"></polyline>
</svg>
</a>
</div>
</article>
</div>
{/*  Pagination / Load More Button  */}
<div className="flex items-center justify-center pt-space-lg">
<button className="inline-flex items-center gap-2 px-space-xl py-3 rounded-full border border-carbon bg-paper-white text-carbon font-label-lg text-label-lg shadow-[3px_3px_0px_#000000] hover:bg-surface-container hover:shadow-[1px_1px_0px_#000000] transition-all">
<svg className="w-4 h-4 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
<path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path>
</svg>
            Muat Lebih Banyak Artikel
          </button>
</div>
</div>
{/*  RIGHT COLUMN: STICKY SIDEBAR (4 COLS)  */}

</div>
</section>
</div></main>
<Footer />
    </>
  );
}