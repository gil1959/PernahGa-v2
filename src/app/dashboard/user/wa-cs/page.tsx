"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function UserWACS() {
  const router = useRouter();
  const [formData, setFormData] = useState({ phoneNumber: "", systemPrompt: "", autoReply: true });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/user/wa-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg("Konfigurasi WA berhasil disimpan! Pega siap membalas.");
      setTimeout(() => router.refresh(), 1000);
    } catch (err: any) {
      setMsg(err.message || "Gagal memperbarui");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-4 uppercase text-carbon">WhatsApp AI CS</h1>
      <p className="text-on-surface-variant mb-8">Atur bagaimana Pega merespons pelanggan Anda via WhatsApp.</p>
      
      {msg && <div className="mb-4 p-3 bg-mint-pop/20 text-carbon rounded-xl border border-carbon font-bold">{msg}</div>}

      <div className="flex gap-4 mb-6">
         <div className="flex-1 bg-paper-white p-4 rounded-xl border border-carbon shadow-[2px_2px_0px_#000000] flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-mint-pop flex items-center justify-center border border-carbon">
               <span className="material-symbols-outlined text-carbon">chat</span>
            </div>
            <div>
               <h3 className="font-bold">Status Koneksi</h3>
               <p className="text-sm">Silakan isi nomor WA untuk mengaktifkan.</p>
            </div>
         </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-paper-white p-6 rounded-xl border border-carbon shadow-[4px_4px_0px_#000000]">
        <div className="flex flex-col gap-2">
          <label className="font-bold">Nomor WhatsApp Bisnis</label>
          <input required name="phoneNumber" value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} className="px-4 py-2 border border-carbon rounded-lg bg-surface-container-low" placeholder="6281234567890" />
        </div>
        
        <div className="flex flex-col gap-2">
          <label className="font-bold">Knowledge Base (System Prompt)</label>
          <p className="text-xs text-on-surface-variant">Tuliskan katalog produk, jam buka, dan gaya bahasa balasan di sini.</p>
          <textarea required rows={6} name="systemPrompt" value={formData.systemPrompt} onChange={e => setFormData({...formData, systemPrompt: e.target.value})} className="px-4 py-2 border border-carbon rounded-lg bg-surface-container-low" placeholder="Kamu adalah CS dari Toko Baju PernahGa. Stok kaos merah sisa 5... Balas dengan ramah dan panggil pelanggan 'Kak'." />
        </div>

        <div className="flex items-center gap-2 mt-2">
          <input type="checkbox" id="autoReply" checked={formData.autoReply} onChange={e => setFormData({...formData, autoReply: e.target.checked})} className="w-5 h-5" />
          <label htmlFor="autoReply" className="font-bold cursor-pointer">Aktifkan Auto Reply (Human Takeover Otomatis)</label>
        </div>

        <button type="submit" disabled={loading} className="mt-4 px-6 py-3 bg-mint-pop text-carbon font-bold rounded-xl hover:-translate-y-1 transition-all border border-carbon shadow-[2px_2px_0px_#000000]">
          {loading ? "Menyimpan..." : "Simpan Konfigurasi AI"}
        </button>
      </form>
      
      <a href="/dashboard/user" className="text-carbon underline mt-6 block font-bold">Kembali ke Dashboard Utama</a>
    </div>
  )
}
