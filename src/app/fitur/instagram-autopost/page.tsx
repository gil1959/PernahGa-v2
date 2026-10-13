import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function FiturInstagram() {
  return (
    <>
      <Navbar />
      <main className="pt-28 pb-space-2xl bg-soft-mist min-h-screen">
        <div className="max-w-5xl mx-auto px-margin-sm lg:px-margin flex flex-col gap-space-2xl">

          <div className="flex flex-col gap-space-sm">
            <span className="inline-block px-space-md py-space-xs rounded-full border border-carbon bg-lavender text-carbon font-label-sm font-bold w-fit">SOLUSI 02 / INSTAGRAM AUTOPOST</span>
            <h1 className="font-heading-2xl text-heading-2xl text-carbon">Konten Instagram Bisnis Anda, Dibuat &amp; Dijadwalkan AI</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              Pega menghasilkan caption, saran visual, dan jadwal posting yang konsisten untuk akun Instagram bisnis Anda, sehingga Anda bisa fokus menjalankan bisnis.
            </p>
            <div className="flex items-center gap-space-sm pt-space-sm">
              <Link href="/register" className="px-space-lg py-space-sm bg-carbon text-paper-white font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#000000] hover:-translate-y-1 transition-transform">Coba Gratis 3 Hari</Link>
              <Link href="/#harga" className="px-space-lg py-space-sm bg-paper-white text-carbon font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#000000] hover:-translate-y-1 transition-transform">Lihat Paket Harga</Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: "edit_note", color: "bg-lavender", title: "Caption AI Siap Pakai", desc: "Pega membuat caption yang menarik, relevan dengan produk, dan disesuaikan dengan tone of voice brand Anda secara otomatis." },
              { icon: "calendar_month", color: "bg-sunburst", title: "Penjadwalan Otomatis", desc: "Tentukan jadwal posting mingguan atau bulanan. Pega akan memposting ke Instagram Anda tepat waktu tanpa perlu campur tangan manual." },
              { icon: "tag", color: "bg-mint-pop", title: "Riset Hashtag Relevan", desc: "Setiap konten dilengkapi rekomendasi hashtag yang diriset berdasarkan niche dan tren terkini untuk jangkauan maksimal." },
              { icon: "insights", color: "bg-electric-blue", title: "Mode Semi-Auto & Full Auto", desc: "Pilih mode draf (Anda review dulu sebelum posting) atau mode autopilot penuh sesuai kebutuhan dan tingkat kepercayaan Anda." },
              { icon: "image", color: "bg-lavender", title: "Saran Visual & Template", desc: "Dapatkan rekomendasi template visual yang selaras dengan identitas brand Anda untuk setiap konten yang dibuat AI." },
              { icon: "analytics", color: "bg-sunburst", title: "Laporan Engagement", desc: "Pantau performa setiap post: like, komentar, reach, dan saran konten selanjutnya dari dasbor PernahGa." },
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

          <div className="bg-carbon border border-carbon rounded-2xl p-space-xl shadow-[4px_4px_0px_#a855f7] text-center flex flex-col items-center gap-4">
            <h2 className="font-headline-md text-headline-md text-paper-white">Konsisten posting tanpa kehabisan ide?</h2>
            <p className="text-paper-white/70 font-body-md text-body-md max-w-lg">Biarkan Pega yang urus konten. Anda cukup approve atau biarkan jalan sendiri.</p>
            <Link href="/register" className="px-space-lg py-space-sm bg-lavender text-carbon font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#a855f7] hover:-translate-y-1 transition-transform">Mulai Sekarang</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
