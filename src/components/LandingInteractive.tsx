"use client";
import { useState } from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconGlobe,
  IconMessageSquare,
  IconSend,
} from "@/components/Icons";

type TabId = "whatsapp" | "instagram" | "website";

type WaPrompt = {
  id: string;
  label: string;
  customerText: string;
  pegaReply: string;
  handoffNote: string;
};

const WA_PROMPTS: WaPrompt[] = [
  {
    id: "stok",
    label: "Tanya stok & sameday",
    customerText: "Halo kak, gamis Zahra Sage Green size L ready? Kirim ke Bandung bisa sameday?",
    pegaReply:
      "Ready kak! Gamis Zahra Sage Green size L tersisa 3 pcs (Rp189.000). Pengiriman sameday Bandung tersedia via Paxel & Grab Express sebelum pukul 16:00 WIB.",
    handoffNote: "Terjawab otomatis dari katalog produk (0.8 dtk)",
  },
  {
    id: "ongkir",
    label: "Cek ongkir ke Surabaya",
    customerText: "Kalau kirim ke Surabaya estimasi berapa hari & ongkirnya berapa ya?",
    pegaReply:
      "Ke Surabaya pakai JNE Reguler estimasi 2–3 hari Rp22.000/kg. Untuk belanja di atas Rp250.000 ada potongan ongkir Rp15.000 kak. Mau langsung kami buatkan pesanannya?",
    handoffNote: "Tarif ekspedisi & aturan promo dihitung otomatis",
  },
  {
    id: "retur",
    label: "Minta tukar ukuran (Takeover)",
    customerText: "Kemarin paketku sudah sampai tapi kebesaran, boleh tukar ke size M?",
    pegaReply:
      "Boleh banget kak, penukaran ukuran berlaku maksimal 3 hari setelah barang diterima selama tag masih terpasang. Sebentar ya, kami sambungkan ke admin gudang untuk cek stok tukar.",
    handoffNote: "Human Takeover aktif — notifikasi diteruskan ke tim admin",
  },
];

type IgPostItem = {
  id: string;
  day: string;
  time: string;
  format: string;
  title: string;
  captionPreview: string;
  hashtags: string;
  approved: boolean;
};

const INITIAL_IG_POSTS: IgPostItem[] = [
  {
    id: "ig-1",
    day: "Rabu",
    time: "18:30 WIB",
    format: "Carousel 5 Slide",
    title: "5 Cara Padu Padan Tunik Pastel untuk Kerja & Kondangan",
    captionPreview: "Bingung pilih outfit yang tetap rapi dari jam kantor sampai acara malam? Simpan panduan 5 kombinasi warna pastel ini.",
    hashtags: "#butikzahra #ootdhijab #fashionumkm",
    approved: true,
  },
  {
    id: "ig-2",
    day: "Jumat",
    time: "12:15 WIB",
    format: "Single Feed + Katalog",
    title: "Restock Terbatas: Koleksi Sage Green Batch 4",
    captionPreview: "Batch sebelumnya habis dalam 48 jam. Cek detail bahan linen adem dan ukuran S–XL di tautan bio atau chat WA kami.",
    hashtags: "#gamissageready #umkmfashion",
    approved: false,
  },
  {
    id: "ig-3",
    day: "Minggu",
    time: "19:00 WIB",
    format: "Reels Skrip + Cover",
    title: "Di Balik Proses Quality Control Sebelum Paket Dikirim",
    captionPreview: "Setiap jahitan dan lipatan dicek manual sebelum masuk ekspedisi agar Anda menerima paket dalam kondisi terbaik.",
    hashtags: "#behindthescenes #lokalbrand",
    approved: false,
  },
];

export default function LandingInteractive() {
  const [activeTab, setActiveTab] = useState<TabId>("whatsapp");
  const [selectedPromptId, setSelectedPromptId] = useState<string>("stok");
  const [igPosts, setIgPosts] = useState<IgPostItem[]>(INITIAL_IG_POSTS);
  const [webVisitorProduct, setWebVisitorProduct] = useState("Gamis Zahra Sage Green");

  const activeWa = WA_PROMPTS.find((p) => p.id === selectedPromptId) ?? WA_PROMPTS[0];

  const togglePostApproval = (id: string) => {
    setIgPosts((prev) =>
      prev.map((post) => (post.id === id ? { ...post, approved: !post.approved } : post))
    );
  };

  return (
    <div className="border border-carbon rounded-[28px] bg-paper-white overflow-hidden">
      {/* Tab Header */}
      <div className="border-b border-carbon bg-surface-container-low px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Simulasi modul PernahGa"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            id="tab-whatsapp"
            aria-selected={activeTab === "whatsapp"}
            aria-controls="panel-whatsapp"
            onClick={() => setActiveTab("whatsapp")}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full border border-carbon font-label-md text-label-sm transition-colors ${
              activeTab === "whatsapp"
                ? "bg-mint-pop text-carbon font-bold"
                : "bg-paper-white text-on-surface-variant hover:text-carbon"
            }`}
          >
            <IconMessageSquare className="w-4 h-4" />
            WhatsApp AI CS
          </button>

          <button
            type="button"
            role="tab"
            id="tab-instagram"
            aria-selected={activeTab === "instagram"}
            aria-controls="panel-instagram"
            onClick={() => setActiveTab("instagram")}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full border border-carbon font-label-md text-label-sm transition-colors ${
              activeTab === "instagram"
                ? "bg-lavender text-carbon font-bold"
                : "bg-paper-white text-on-surface-variant hover:text-carbon"
            }`}
          >
            <IconCalendar className="w-4 h-4" />
            Kalender Instagram
          </button>

          <button
            type="button"
            role="tab"
            id="tab-website"
            aria-selected={activeTab === "website"}
            aria-controls="panel-website"
            onClick={() => setActiveTab("website")}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full border border-carbon font-label-md text-label-sm transition-colors ${
              activeTab === "website"
                ? "bg-sky-wash text-carbon font-bold"
                : "bg-paper-white text-on-surface-variant hover:text-carbon"
            }`}
          >
            <IconGlobe className="w-4 h-4" />
            Website Terhubung WA
          </button>
        </div>

        <span className="font-label-sm text-[12px] text-on-surface-variant">
          Simulasi Interaktif · Contoh Alur Butik Zahra
        </span>
      </div>

      {/* Panel 1: WhatsApp AI CS */}
      {activeTab === "whatsapp" && (
        <div
          role="tabpanel"
          id="panel-whatsapp"
          aria-labelledby="tab-whatsapp"
          className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-carbon/15"
        >
          <div className="lg:col-span-5 min-w-0 p-6 bg-surface-container-low/50 flex flex-col justify-between gap-6">
            <div>
              <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
                Uji respons Pega pada skenario pelanggan nyata
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
                Pilih pertanyaan di bawah untuk melihat bagaimana Pega menjawab dari katalog atau meneruskan kasus khusus ke tim manusia.
              </p>
              <div className="flex flex-col gap-2.5">
                {WA_PROMPTS.map((item) => {
                  const selected = item.id === activeWa.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPromptId(item.id)}
                      className={`w-full min-h-[44px] text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-2 font-label-md text-label-sm ${
                        selected
                          ? "border-carbon bg-paper-white text-carbon font-bold shadow-[2px_2px_0px_#000000]"
                          : "border-carbon/20 bg-paper-white/70 text-on-surface-variant hover:border-carbon hover:text-carbon"
                      }`}
                    >
                      <span>{item.label}</span>
                      <IconArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-carbon/15 flex items-center justify-between text-xs text-on-surface-variant">
              <span>Status API: Meta Cloud API Aktif</span>
              <Link href="/fitur/wa-cs-ai" className="font-bold text-primary hover:underline">
                Detail WA CS AI
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0 p-6 bg-paper-white flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between pb-3 border-b border-carbon/15">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full border border-carbon bg-mint-pop overflow-hidden flex items-center justify-center shrink-0">
                  <img src="/logo.png" alt="Pega" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-label-md text-label-md text-carbon leading-tight">
                    Pega — Butik Zahra CS
                  </p>
                  <p className="text-xs text-on-surface-variant">Aktif 24/7 · Bahasa Indonesia natural</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full border border-carbon bg-mint-pop/35 text-xs font-bold text-carbon">
                Auto-Pilot
              </span>
            </div>

            <div className="flex flex-col gap-4 py-2">
              <div className="self-start max-w-[85%] bg-soft-mist border border-carbon rounded-2xl rounded-tl-sm px-4 py-3">
                <p className="font-body-sm text-body-sm text-carbon">{activeWa.customerText}</p>
                <span className="block text-right text-[11px] text-on-surface-variant mt-1 tabular-nums">
                  14:02
                </span>
              </div>

              <div className="self-end max-w-[90%] bg-mint-pop/25 border border-carbon rounded-2xl rounded-tr-sm px-4 py-3">
                <p className="text-xs font-bold text-on-primary-fixed mb-1">
                  Pega AI · 0.8 detik
                </p>
                <p className="font-body-sm text-body-sm text-carbon">{activeWa.pegaReply}</p>
                <p className="mt-2.5 pt-2 border-t border-carbon/15 text-xs font-semibold text-on-surface-variant">
                  {activeWa.handoffNote}
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2.5">
              <div className="flex-1 bg-surface-container-low border border-carbon/30 rounded-full px-4 py-2.5 text-sm text-on-surface-variant">
                Ketik pesan atau pilih skenario di sebelah kiri...
              </div>
              <span
                aria-hidden="true"
                className="w-10 h-10 rounded-full bg-carbon text-paper-white flex items-center justify-center shrink-0"
              >
                <IconSend className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Panel 2: Instagram Autopost */}
      {activeTab === "instagram" && (
        <div
          role="tabpanel"
          id="panel-instagram"
          aria-labelledby="tab-instagram"
          className="p-6 bg-paper-white"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5 mb-5 border-b border-carbon/15">
            <div>
              <h3 className="font-headline-sm text-headline-sm text-carbon">
                Antrean Konten Mingguan (One-Click Approval)
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Klik tombol persetujuan pada draf untuk menjadwalkan publikasi otomatis ke Instagram Bisnis Anda.
              </p>
            </div>
            <Link
              href="/fitur/instagram-autopost"
              className="text-sm font-bold text-primary hover:underline shrink-0"
            >
              Pelajari Modul Instagram
            </Link>
          </div>

          <div className="divide-y divide-carbon/15 border border-carbon rounded-2xl overflow-hidden">
            {igPosts.map((post) => (
              <div
                key={post.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-paper-white hover:bg-surface-container-low/60 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-full border border-carbon bg-lavender/45 text-xs font-bold text-carbon">
                      {post.day}, {post.time}
                    </span>
                    <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wide">
                      {post.format}
                    </span>
                  </div>
                  <p className="font-label-lg text-label-lg text-carbon">{post.title}</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-2">
                    {post.captionPreview} <span className="text-primary">{post.hashtags}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border border-carbon ${
                      post.approved ? "bg-mint-pop text-carbon" : "bg-sunburst/45 text-carbon"
                    }`}
                  >
                    {post.approved ? "Terjadwal Auto-Publish" : "Menunggu Persetujuan"}
                  </span>
                  <button
                    type="button"
                    onClick={() => togglePostApproval(post.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-full border border-carbon font-label-sm text-label-sm transition-colors inline-flex items-center gap-1.5 ${
                      post.approved
                        ? "bg-paper-white text-carbon hover:bg-soft-mist"
                        : "bg-carbon text-paper-white hover:bg-primary hover:border-primary"
                    }`}
                  >
                    {post.approved ? (
                      "Batalkan Jadwal"
                    ) : (
                      <>
                        <IconCheck className="w-3.5 h-3.5" />
                        Setujui Draf
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Panel 3: Website Terhubung WA */}
      {activeTab === "website" && (
        <div
          role="tabpanel"
          id="panel-website"
          aria-labelledby="tab-website"
          className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-carbon/15"
        >
          <div className="lg:col-span-6 min-w-0 p-6 bg-sky-wash/35">
            <p className="font-label-sm text-label-sm text-primary uppercase tracking-wider mb-2">
              Etalase Web Bisnis Kustom
            </p>
            <h3 className="font-headline-sm text-headline-sm text-carbon mb-2">
              Pengunjung web langsung masuk ke obrolan Pega dengan konteks produk
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-5">
              Pilih item di etalase di bawah untuk melihat pesan otomatis yang diterima WhatsApp CS AI Anda.
            </p>

            <div className="space-y-2.5">
              {[
                { name: "Gamis Zahra Sage Green", price: "Rp189.000", sku: "GZ-SG-L" },
                { name: "Tunik Linen Pastel", price: "Rp165.000", sku: "TL-PS-M" },
                { name: "Paket Seragam Keluarga", price: "Rp620.000", sku: "PK-SR-04" },
              ].map((prod) => {
                const selected = webVisitorProduct === prod.name;
                return (
                  <button
                    key={prod.sku}
                    type="button"
                    onClick={() => setWebVisitorProduct(prod.name)}
                    className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      selected
                        ? "bg-paper-white border-carbon font-bold shadow-[2px_2px_0px_#000000]"
                        : "bg-paper-white/80 border-carbon/20 hover:border-carbon"
                    }`}
                  >
                    <div>
                      <span className="block text-sm text-carbon">{prod.name}</span>
                      <span className="text-xs text-on-surface-variant tabular-nums">
                        SKU {prod.sku} · {prod.price}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-primary">Tanya via WA</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 p-6 bg-paper-white flex flex-col justify-between gap-5">
            <div>
              <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-3">
                Konteks Terkirim ke WhatsApp AI CS
              </p>
              <div className="border border-carbon rounded-2xl p-4 bg-surface-container-low space-y-3">
                <div className="flex items-center justify-between text-xs text-on-surface-variant border-b border-carbon/15 pb-2">
                  <span>Sumber: website-butikzahra.com</span>
                  <span>Sinkron Real-Time</span>
                </div>
                <p className="font-body-sm text-body-sm text-carbon">
                  &ldquo;Halo Pega, saya tertarik dengan <strong>{webVisitorProduct}</strong> dari halaman katalog web. Apakah stok saat ini masih tersedia?&rdquo;
                </p>
                <div className="p-3 rounded-xl bg-mint-pop/25 border border-carbon/30 text-sm text-carbon">
                  <strong>Balasan otomatis Pega:</strong> Produk <strong>{webVisitorProduct}</strong> tersedia. Tim kami siap proses pesanan atau jawab detail ukuran untuk Anda.
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-carbon/15">
              <span className="text-xs text-on-surface-variant">Selesai dibangun dalam 3–7 hari kerja</span>
              <Link
                href="/fitur/website-kustom"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
              >
                Lihat Spesifikasi Web
                <IconArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
