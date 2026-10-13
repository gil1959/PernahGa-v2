import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function FiturWebsite() {
  return (
    <>
      <Navbar />
      <main className="pt-28 pb-space-2xl bg-soft-mist min-h-screen">
        <div className="max-w-5xl mx-auto px-margin-sm lg:px-margin flex flex-col gap-space-2xl">

          <div className="flex flex-col gap-space-sm">
            <span className="inline-block px-space-md py-space-xs rounded-full border border-carbon bg-sunburst text-carbon font-label-sm font-bold w-fit">SOLUSI 03 / WEBSITE KUSTOM</span>
            <h1 className="font-heading-2xl text-heading-2xl text-carbon">Website Bisnis Profesional, Siap Dalam Hitungan Hari</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              Tim PernahGa membangun website bisnis kustom yang cepat, SEO-friendly, dan terintegrasi langsung dengan sistem WA CS AI Pega milik Anda.
            </p>
            <div className="flex items-center gap-space-sm pt-space-sm">
              <Link href="/register" className="px-space-lg py-space-sm bg-carbon text-paper-white font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#000000] hover:-translate-y-1 transition-transform">Request Website Sekarang</Link>
              <Link href="/#harga" className="px-space-lg py-space-sm bg-paper-white text-carbon font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#000000] hover:-translate-y-1 transition-transform">Lihat Paket Harga</Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: "speed", color: "bg-sunburst", title: "Performa Tinggi & Cepat", desc: "Dibangun dengan Next.js dan teknologi modern. Skor PageSpeed 90+ sehingga Google menyukai website Anda dan pengunjung tidak kabur karena loading lama." },
              { icon: "search", color: "bg-mint-pop", title: "SEO-Ready dari Hari Pertama", desc: "Struktur halaman, meta tag, sitemap, dan schema markup sudah dioptimasi sejak awal untuk tampil di halaman pertama Google." },
              { icon: "devices", color: "bg-electric-blue", title: "Responsif di Semua Perangkat", desc: "Tampilan sempurna di HP, tablet, dan desktop. Lebih dari 70% pengunjung bisnis UMKM datang dari mobile." },
              { icon: "chat_bubble", color: "bg-lavender", title: "Integrasi WA CS AI Pega", desc: "Website Anda langsung terhubung dengan Pega. Tombol chat WhatsApp otomatis tersambung ke AI CS Anda yang sudah aktif." },
              { icon: "edit", color: "bg-sunburst", title: "Revisi Fleksibel via Tiket", desc: "Butuh update teks, gambar, atau fitur baru? Cukup buat tiket dari dashboard dan tim PernahGa akan mengerjakannya." },
              { icon: "shield", color: "bg-mint-pop", title: "Hosting & Domain Diurus", desc: "Kami bantu setup domain, SSL, dan hosting. Anda fokus jualan, teknis kami yang urus." },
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

          <div className="bg-carbon border border-carbon rounded-2xl p-space-xl shadow-[4px_4px_0px_#ffd731] text-center flex flex-col items-center gap-4">
            <h2 className="font-headline-md text-headline-md text-paper-white">Bisnis Anda layak punya website yang bekerja keras untuk Anda.</h2>
            <p className="text-paper-white/70 font-body-md text-body-md max-w-lg">Request sekarang dan website Anda bisa live dalam 3-7 hari kerja.</p>
            <Link href="/register" className="px-space-lg py-space-sm bg-sunburst text-carbon font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#ffd731] hover:-translate-y-1 transition-transform">Mulai Sekarang</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
