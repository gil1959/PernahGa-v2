"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function UserCustomWeb() {
  const router = useRouter();
  const [formData, setFormData] = useState({ title: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/user/web-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg("Tiket pembuatan website berhasil dikirim! Tim PernahGa akan segera menghubungi Anda.");
      setFormData({ title: "", description: "" });
      setTimeout(() => router.refresh(), 2000);
    } catch (err: any) {
      setMsg(err.message || "Gagal mengirim tiket");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-4 uppercase text-carbon">Tiket Website Kustom</h1>
      <p className="text-on-surface-variant mb-8">Buat request untuk pembuatan, revisi, atau kendala website bisnis Anda.</p>
      
      {msg && <div className="mb-4 p-3 bg-mint-pop/20 text-carbon rounded-xl border border-carbon font-bold">{msg}</div>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-paper-white p-6 rounded-xl border border-carbon shadow-[4px_4px_0px_#000000]">
        <div className="flex flex-col gap-2">
          <label className="font-bold">Judul Request / Nama Domain</label>
          <input required name="title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="px-4 py-2 border border-carbon rounded-lg bg-surface-container-low" placeholder="Misal: Buatkan web untuk tokobaju.com" />
        </div>
        
        <div className="flex flex-col gap-2">
          <label className="font-bold">Deskripsi Kebutuhan</label>
          <p className="text-xs text-on-surface-variant">Jelaskan tema, warna, dan fitur web yang Anda inginkan secara detail.</p>
          <textarea required rows={5} name="description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="px-4 py-2 border border-carbon rounded-lg bg-surface-container-low" placeholder="Saya mau web company profile, warna dominan hijau, ada halaman kontak dan gallery produk..." />
        </div>

        <button type="submit" disabled={loading} className="mt-4 px-6 py-3 bg-sunburst text-carbon font-bold rounded-xl hover:-translate-y-1 transition-all border border-carbon shadow-[2px_2px_0px_#000000]">
          {loading ? "Mengirim..." : "Kirim Tiket Web"}
        </button>
      </form>
      
      <a href="/dashboard/user" className="text-carbon underline mt-6 block font-bold">Kembali ke Dashboard Utama</a>
    </div>
  )
}
