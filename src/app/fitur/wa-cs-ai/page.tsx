import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function FiturWACSAI() {
  return (
    <>
      <Navbar />
      <main className="pt-28 pb-space-2xl bg-soft-mist min-h-screen">
        <div className="max-w-5xl mx-auto px-margin-sm lg:px-margin flex flex-col gap-space-2xl">

          <div className="flex flex-col gap-space-sm">
            <span className="inline-block px-space-md py-space-xs rounded-full border border-carbon bg-mint-pop text-carbon font-label-sm font-bold w-fit">SOLUSI 01 / WA CS AI</span>
            <h1 className="font-heading-2xl text-heading-2xl text-carbon">Layanan Pelanggan WhatsApp Berbasis AI, Aktif 24/7</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              Pega mempelajari produk, harga, dan kebijakan bisnis Anda, lalu menjawab setiap pertanyaan pelanggan secara otomatis dengan bahasa yang natural dan sesuai identitas merek Anda.
            </p>
            <div className="flex items-center gap-space-sm pt-space-sm">
              <Link href="/register" className="px-space-lg py-space-sm bg-carbon text-paper-white font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#000000] hover:-translate-y-1 transition-transform">Coba Gratis 3 Hari</Link>
              <Link href="/#harga" className="px-space-lg py-space-sm bg-paper-white text-carbon font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#000000] hover:-translate-y-1 transition-transform">Lihat Paket Harga</Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: "psychology", color: "bg-mint-pop", title: "Pega Belajar Produk Anda", desc: "Unggah katalog PDF, link toko, atau ketik langsung info produk. Pega memahami semua itu dalam hitungan detik dan siap menjawab." },
              { icon: "schedule", color: "bg-sunburst", title: "Respon Instan 24/7", desc: "Tidak ada pelanggan yang dibiarkan menunggu. Pega membalas dalam hitungan detik, bahkan saat Anda tidur atau hari libur." },
              { icon: "support_agent", color: "bg-electric-blue", title: "Human Takeover Otomatis", desc: "Saat ada pertanyaan yang perlu keputusan manusia, Pega langsung notifikasi ke tim Anda untuk mengambil alih percakapan." },
              { icon: "bar_chart", color: "bg-lavender", title: "Laporan Performa AI", desc: "Pantau jumlah pesan dibalas, topik pertanyaan terbanyak, dan tingkat kepuasan pelanggan dari dashboard Anda." },
              { icon: "lock", color: "bg-mint-pop", title: "Berbasis WhatsApp Cloud API Resmi", desc: "Terhubung langsung dengan API resmi Meta. Nomor WA bisnis Anda aman, tidak akan kena banned, dan bisa ganti kapan saja." },
              { icon: "translate", color: "bg-sunburst", title: "Multi Bahasa & Gaya Bicara", desc: "Atur apakah Pega harus formal, santai, atau campur bahasa. Sesuaikan dengan karakter brand Anda." },
            ].map(item => (
              <div key={item.title} className="bg-paper-white border border-carbon rounded-2xl p-space-lg shadow-[4px_4px_0px_#000000] flex gap-4">
                <div className={`w-12 h-12 shrink-0 rounded-xl ${item.color} border border-carbon flex items-center justify-center shadow-[2px_2px_0px_#000000]`}>
                  <span className="material-symbols-outlined text-carbon text-xl">{item.icon}</span>
                </div>
                <div>
                  <h3 className="font-label-lg text-label-lg text-carbon font-bold mb-1">{item.title}</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-carbon border border-carbon rounded-2xl p-space-xl shadow-[4px_4px_0px_#55db9c] text-center flex flex-col items-center gap-4">
            <h2 className="font-headline-md text-headline-md text-paper-white">Siap punya CS AI yang tidak pernah tidur?</h2>
            <p className="text-paper-white/70 font-body-md text-body-md max-w-lg">Mulai trial gratis 3 hari. Tanpa kartu kredit, bisa batal kapan saja.</p>
            <Link href="/register" className="px-space-lg py-space-sm bg-mint-pop text-carbon font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#55db9c] hover:-translate-y-1 transition-transform">Mulai Sekarang</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
