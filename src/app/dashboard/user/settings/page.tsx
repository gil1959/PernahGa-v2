"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function UserSettings() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", phone: "", businessName: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  // In a real app we'd fetch current data via API or pass from server layout
  // For now we'll just allow them to update it blindly or use initial state.

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/user/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg("Data berhasil diperbarui!");
      setTimeout(() => router.refresh(), 1000);
    } catch (err: any) {
      setMsg(err.message || "Gagal memperbarui");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-4 uppercase text-carbon">Pengaturan Akun & Bisnis</h1>
      <p className="text-on-surface-variant mb-8">Perbarui informasi profil dan bisnis Anda di sini.</p>
      
      {msg && <div className="mb-4 p-3 bg-mint-pop/20 text-carbon rounded-xl border border-carbon font-bold">{msg}</div>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-paper-white p-6 rounded-xl border border-carbon shadow-[4px_4px_0px_#000000]">
        <div className="flex flex-col gap-2">
          <label className="font-bold">Nama Lengkap</label>
          <input required name="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="px-4 py-2 border border-carbon rounded-lg bg-surface-container-low" placeholder="Ubah nama..." />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-bold">Nomor Telepon Pribadi</label>
          <input name="phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="px-4 py-2 border border-carbon rounded-lg bg-surface-container-low" placeholder="08..." />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-bold">Nama Bisnis</label>
          <input required name="businessName" value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} className="px-4 py-2 border border-carbon rounded-lg bg-surface-container-low" placeholder="Toko Baru..." />
        </div>
        <button type="submit" disabled={loading} className="mt-4 px-6 py-3 bg-carbon text-paper-white font-bold rounded-xl hover:-translate-y-1 transition-all">
          {loading ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </form>
      
      <a href="/dashboard/user" className="text-carbon underline mt-6 block font-bold">Kembali ke Dashboard Utama</a>
    </div>
  )
}
