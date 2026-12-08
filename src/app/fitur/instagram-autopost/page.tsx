import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import {
  IconArrowRight,
  IconBarChart,
  IconCalendar,
  IconCamera,
  IconCheckCircle,
  IconFileText,
  IconHash,
} from "@/components/Icons";

const CAPABILITIES = [
  {
    code: "01",
    icon: IconFileText,
    title: "Caption AI Siap Pakai",
    desc: "Pega menyusun caption relevan dengan detail produk serta menyesuaikan gaya bahasa brand Anda tanpa terdengar seperti template.",
  },
  {
    code: "02",
    icon: IconCalendar,
    title: "Penjadwalan Mingguan Otomatis",
    desc: "Atur slot jadwal tayang mingguan atau bulanan. Konten terbit tepat waktu ke akun Instagram Bisnis Anda melalui Meta Graph API.",
  },
  {
    code: "03",
    icon: IconHash,
    title: "Riset Hashtag Niche UMKM",
    desc: "Setiap draf dilengkapi kombinasi hashtag relevan berdasarkan kategori usaha untuk menjangkau audiens yang tepat.",
  },
  {
    code: "04",
    icon: IconCheckCircle,
    title: "Mode One-Click Approval & Autopilot",
    desc: "Tinjau draf terlebih dahulu sebelum tayang, atau aktifkan jadwal otomatis penuh saat Anda sedang padat mengurus operasional.",
  },
  {
    code: "05",
    icon: IconCamera,
    title: "Arahan Visual & Struktur Slide",
    desc: "Setiap ide carousel atau single post disertai panduan komposisi visual agar selaras dengan identitas warna merek Anda.",
  },
  {
    code: "06",
    icon: IconBarChart,
    title: "Ringkasan Performa Konten",
    desc: "Pantau topik yang paling banyak memicu interaksi dan chat masuk ke WhatsApp dari satu tampilan laporan.",
  },
];

const QUEUE_SPECIMEN = [
  { day: "Senin · 18:30", topic: "Edukasi Perawatan Bahan Linen", status: "Terjadwal", tone: "bg-mint-pop" },
  { day: "Rabu · 12:15", topic: "Carousel 5 Mix & Match Produk", status: "Siap Tinjau", tone: "bg-sunburst" },
  { day: "Jumat · 19:00", topic: "Testimoni & Promo Akhir Pekan", status: "Draf AI", tone: "bg-lavender" },
];

export default function FiturInstagram() {
  return (
    <>
      <Navbar />
      <main className="pt-[72px] bg-background min-h-screen">
        {/* Hero Band */}
        <section className="w-full bg-lavender/40 border-b border-carbon px-margin-sm lg:px-margin py-space-xl lg:py-space-2xl">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              <nav aria-label="Breadcrumb" className="font-label-sm text-label-sm text-on-surface-variant mb-4 flex items-center gap-2">
                <Link href="/" className="hover:text-carbon">Beranda</Link>
                <span>/</span>
                <span className="text-carbon font-bold">Instagram Autopost</span>
              </nav>
              <h1 className="font-headline-lg text-headline-lg-mobile md:text-[52px] md:leading-[1.04] text-carbon uppercase tracking-tight mb-4">
                Konten Instagram Bisnis Disusun &amp; Dijadwalkan AI
              </h1>
              <p className="font-body-lg text-body-md md:text-body-lg text-on-surface-variant max-w-[54ch] mb-7">
                Pega menyiapkan ide konten, copywriting caption, saran visual, dan jadwal publikasi konsisten sehingga akun bisnis Anda tetap aktif meski tim sedang sibuk.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md shadow-[3px_3px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors"
                >
                  <span>Coba Gratis 3 Hari</span>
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

            {/* Editorial Queue Specimen */}
            <div className="lg:col-span-6 bg-paper-white border border-carbon rounded-[24px] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-carbon/15 flex items-center justify-between bg-surface-container-low">
                <span className="inline-flex items-center gap-2 font-label-md text-label-md text-carbon font-bold">
                  <IconCalendar className="w-4 h-4 text-secondary" />
                  <span>Antrean Jadwal Mingguan</span>
                </span>
                <span className="text-xs font-semibold text-on-surface-variant">Meta Graph API</span>
              </div>
              <div className="divide-y divide-carbon/15">
                {QUEUE_SPECIMEN.map((row) => (
                  <div key={row.day} className="px-5 py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-on-surface-variant tabular-nums">{row.day}</p>
                      <p className="font-label-md text-label-md text-carbon font-bold mt-0.5">{row.topic}</p>
                    </div>
                    <span className={`shrink-0 px-3 py-1 rounded-full border border-carbon ${row.tone} text-xs font-bold text-carbon`}>
                      {row.status}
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
              Kemampuan Inti Instagram Autopost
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
                      <span className="w-10 h-10 rounded-xl bg-lavender/60 border border-carbon flex items-center justify-center text-carbon shrink-0">
                        <CapIcon className="w-5 h-5" />
                      </span>
                      <span className="font-label-sm text-label-sm text-secondary font-bold tabular-nums">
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
              Konsisten posting tanpa kehabisan ide
            </h2>
            <p className="font-body-md text-body-md text-paper-white/80 max-w-lg mx-auto mb-7">
              Biarkan Pega menyiapkan draf konten mingguan. Anda cukup tinjau dan setujui dalam satu klik.
            </p>
            <Link
              href="/register"
              className="min-h-[46px] inline-flex items-center gap-2 px-7 py-3 rounded-full bg-lavender text-carbon font-label-md text-label-md border border-carbon hover:bg-sunburst transition-colors"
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
