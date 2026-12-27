import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import {
  IconArrowRight,
  IconBarChart,
  IconBookOpen,
  IconCheck,
  IconMessageSquare,
  IconShield,
  IconSliders,
  IconUserCheck,
  IconZap,
} from "@/components/Icons";

const CAPABILITIES = [
  {
    code: "01",
    icon: IconBookOpen,
    title: "Belajar Katalog & Kebijakan Toko",
    desc: "Unggah katalog PDF, tautan toko, atau daftar FAQ. Pega memproses detail produk, varian ukuran, dan aturan toko dalam hitungan detik.",
  },
  {
    code: "02",
    icon: IconZap,
    title: "Respon Instan 24/7 di WhatsApp",
    desc: "Tidak ada calon pembeli yang dibiarkan menunggu. Pega membalas pertanyaan harga, stok, dan ongkir secara natural bahkan di luar jam kerja.",
  },
  {
    code: "03",
    icon: IconUserCheck,
    title: "Human Takeover Otomatis",
    desc: "Pertanyaan kompleks, komplain khusus, atau negosiasi grosir diteruskan seketika ke tim admin Anda lengkap dengan ringkasan percakapan.",
  },
  {
    code: "04",
    icon: IconShield,
    title: "WhatsApp Cloud API Resmi Meta",
    desc: "Terhubung langsung ke API resmi Meta sehingga nomor bisnis Anda aman, stabil, dan bebas risiko pemblokiran bot tidak resmi.",
  },
  {
    code: "05",
    icon: IconSliders,
    title: "Gaya Bahasa Sesuai Identitas Brand",
    desc: "Atur sapaan formal, ramah, atau kasual agar setiap balasan terasa ditulis langsung oleh staf toko Anda sendiri.",
  },
  {
    code: "06",
    icon: IconBarChart,
    title: "Ringkasan Topik & Performa Harian",
    desc: "Pantau jumlah percakapan, produk paling sering ditanyakan, dan momen pengalihan ke admin langsung dari dashboard.",
  },
];

export default function FiturWACSAI() {
  return (
    <>
      <Navbar />
      <main className="pt-[72px] bg-background min-h-screen">
        {/* Hero Band */}
        <section className="w-full bg-mint-pop/25 border-b border-carbon px-margin-sm lg:px-margin py-space-xl lg:py-space-2xl">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              <nav aria-label="Breadcrumb" className="font-label-sm text-label-sm text-on-surface-variant mb-4 flex items-center gap-2">
                <Link href="/" className="hover:text-carbon">Beranda</Link>
                <span>/</span>
                <span className="text-carbon font-bold">WA CS AI</span>
              </nav>
              <h1 className="font-headline-lg text-headline-lg-mobile md:text-[52px] md:leading-[1.04] text-carbon uppercase tracking-tight mb-4">
                Layanan Pelanggan WhatsApp Berbasis AI, Aktif 24/7
              </h1>
              <p className="font-body-lg text-body-md md:text-body-lg text-on-surface-variant max-w-[54ch] mb-7">
                Pega mempelajari katalog produk, harga, dan kebijakan bisnis Anda, lalu melayani pertanyaan pelanggan secara otomatis dengan bahasa natural sesuai karakter brand.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/#harga"
                  className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md shadow-[3px_3px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors"
                >
                  <span>Pilih Paket Sekarang</span>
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

            {/* Product-specific transcript specimen */}
            <div className="lg:col-span-6 bg-paper-white border border-carbon rounded-[24px] p-5 sm:p-6">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-carbon/15">
                <span className="inline-flex items-center gap-2 font-label-md text-label-md text-carbon font-bold">
                  <IconMessageSquare className="w-4 h-4 text-primary" />
                  <span>Alur Balasan &amp; Human Takeover</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-mint-pop/40 border border-carbon text-xs font-bold text-carbon">
                  Contoh Sesi
                </span>
              </div>
              <div className="space-y-3 text-sm">
                <div className="bg-soft-mist border border-carbon rounded-xl p-3 max-w-[85%]">
                  <span className="block text-[11px] font-bold text-on-surface-variant mb-0.5">Pelanggan · 21:14</span>
                  <p className="text-carbon">Kak, mau pesan 40 pcs kemeja seragam kantor untuk minggu depan, bisa dapat harga grosir?</p>
                </div>
                <div className="bg-mint-pop/25 border border-carbon rounded-xl p-3 max-w-[90%] ml-auto">
                  <span className="block text-[11px] font-bold text-on-primary-fixed mb-0.5">Pega AI · 0.9 detik</span>
                  <p className="text-carbon">Untuk pesanan di atas 25 pcs tersedia harga khusus korporat. Mohon tunggu sebentar, kami teruskan ke tim penjualan untuk penawaran resminya ya kak.</p>
                </div>
                <div className="border-t border-carbon/15 pt-3 flex items-center justify-between text-xs text-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-carbon">
                    <IconCheck className="w-4 h-4 text-primary" />
                    Notifikasi Takeover terkirim ke WhatsApp Admin
                  </span>
                  <span className="tabular-nums">21:14 WIB</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capability Ledger */}
        <section className="w-full bg-paper-white border-b border-carbon px-margin-sm lg:px-margin py-space-2xl">
          <div className="max-w-7xl mx-auto">
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon uppercase tracking-tight mb-8">
              Kemampuan Inti WA CS AI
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
                      <span className="w-10 h-10 rounded-xl bg-mint-pop/35 border border-carbon flex items-center justify-center text-carbon shrink-0">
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
              Siap punya CS WhatsApp yang aktif 24/7?
            </h2>
            <p className="font-body-md text-body-md text-paper-white/80 max-w-lg mx-auto mb-7">
              Pilih paket layanan PernahGa dan aktifkan asisten WhatsApp CS 24/7 langsung untuk
              bisnis Anda hari ini.
            </p>
            <Link
              href="/#harga"
              className="min-h-[46px] inline-flex items-center gap-2 px-7 py-3 rounded-full bg-mint-pop text-carbon font-label-md text-label-md border border-carbon hover:bg-sunburst transition-colors"
            >
              <span>Pilih Paket</span>
              <IconArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
