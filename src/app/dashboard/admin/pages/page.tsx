"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminPages() {
  const [pages, setPages] = useState<any[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [formData, setFormData] = useState({ titleId: "", contentId: "", titleEn: "", contentEn: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const pageOptions = [
    { slug: "tentang", name: "Tentang Kami" },
    { slug: "legal-privasi", name: "Legal: Kebijakan Privasi" },
    { slug: "legal-syarat", name: "Legal: Syarat & Ketentuan" },
    { slug: "legal-penghapusan", name: "Legal: Hak Penghapusan Data" },
    { slug: "legal-sla", name: "Legal: SLA & Garansi Uptime" }
  ];

  useEffect(() => {
    fetch("/api/admin/pages").then(r => r.json()).then(data => {
      setPages(data);
      setLoading(false);
    });
  }, []);

  const handleSelect = (slug: string) => {
    setSelectedSlug(slug);
    setMsg("");
    const exist = pages.find(p => p.slug === slug);
    if (exist) {
      setFormData({ titleId: exist.titleId, contentId: exist.contentId, titleEn: exist.titleEn || "", contentEn: exist.contentEn || "" });
    } else {
      setFormData({ titleId: "", contentId: "", titleEn: "", contentEn: "" });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: selectedSlug, ...formData })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setMsg("Halaman berhasil disimpan!");
      // Update local state
      const newPages = pages.filter(p => p.slug !== selectedSlug);
      setPages([...newPages, data.page]);
    } catch (err: any) {
      setMsg(err.message || "Gagal menyimpan halaman.");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateAI = async () => {
    setAiLoading(true);
    try {
      const pName = pageOptions.find(p => p.slug === selectedSlug)?.name || selectedSlug;
      const res = await fetch("/api/admin/pages/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: `Halaman: ${pName}` })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal dari API AI");
      
      setFormData(prev => ({ 
        ...prev, 
        titleId: data.titleId || prev.titleId,
        contentId: data.contentId || prev.contentId,
        titleEn: data.titleEn || prev.titleEn,
        contentEn: data.contentEn || prev.contentEn
      }));
    } catch (err: any) {
      alert(err.message || "Gagal menggunakan AI.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="p-8">Memuat...</div>;

  return (
    <div className="p-8 max-w-5xl">
      <h1 className="text-3xl font-bold mb-2">Manajemen Konten Page</h1>
      <p className="text-on-surface-variant mb-6">Ubah konten halaman statis seperti Tentang Kami dan Legal. Mendukung format HTML dasar.</p>

      <div className="flex gap-2 mb-6 flex-wrap">
        {pageOptions.map(opt => (
          <button 
            key={opt.slug} 
            onClick={() => handleSelect(opt.slug)}
            className={`px-4 py-2 rounded-full border border-carbon font-bold text-sm ${selectedSlug === opt.slug ? 'bg-carbon text-paper-white shadow-[2px_2px_0px_#55db9c]' : 'bg-paper-white text-carbon hover:bg-sky-wash shadow-[2px_2px_0px_#000]'}`}
          >
            {opt.name}
          </button>
        ))}
      </div>

      {msg && <div className="mb-4 p-3 bg-mint-pop/20 text-green-800 rounded border border-green-800 font-bold">{msg}</div>}

      {selectedSlug && (
        <form onSubmit={handleSave} className="bg-paper-white p-6 rounded-xl border border-carbon shadow-[4px_4px_0px_#000000] flex flex-col gap-4">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-xl font-bold">Edit: {pageOptions.find(p => p.slug === selectedSlug)?.name}</h2>
            <button type="button" onClick={handleGenerateAI} disabled={aiLoading} className="flex items-center gap-2 px-3 py-1.5 bg-sunburst border border-carbon rounded-lg font-bold text-sm hover:brightness-95 disabled:opacity-50 shadow-[2px_2px_0px_#000]">
              <span className="material-symbols-outlined text-sm">smart_toy</span>
              {aiLoading ? "Sedang Menulis..." : "Generate isi dengan AI Pega"}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-3">
              <h3 className="font-bold border-b border-carbon pb-1 text-mint-pop drop-shadow-[1px_1px_0_#000]">Versi Indonesia</h3>
              <div>
                <label className="font-bold text-sm">Judul Halaman (ID)</label>
                <input required value={formData.titleId} onChange={e => setFormData({...formData, titleId: e.target.value})} className="w-full mt-1 px-3 py-2 border border-carbon rounded bg-surface-container-low" />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="font-bold text-sm">Konten (HTML) (ID)</label>
                <textarea required value={formData.contentId} onChange={e => setFormData({...formData, contentId: e.target.value})} className="w-full flex-1 min-h-[300px] mt-1 px-3 py-2 border border-carbon rounded bg-surface-container-low text-sm font-mono" />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-bold border-b border-carbon pb-1 text-sky-400 drop-shadow-[1px_1px_0_#000]">English Version (Opsional)</h3>
              <div>
                <label className="font-bold text-sm">Judul Halaman (EN)</label>
                <input value={formData.titleEn} onChange={e => setFormData({...formData, titleEn: e.target.value})} className="w-full mt-1 px-3 py-2 border border-carbon rounded bg-surface-container-low" />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="font-bold text-sm">Konten (HTML) (EN)</label>
                <textarea value={formData.contentEn} onChange={e => setFormData({...formData, contentEn: e.target.value})} className="w-full flex-1 min-h-[300px] mt-1 px-3 py-2 border border-carbon rounded bg-surface-container-low text-sm font-mono" />
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving} className="mt-4 w-full py-3 bg-carbon text-paper-white font-bold rounded-lg hover:brightness-125 disabled:opacity-50">
            {saving ? "Menyimpan..." : "Simpan Halaman"}
          </button>
        </form>
      )}
    </div>
  );
}
