"use client";
import React, { useState, useEffect } from "react";

type PageEntry = {
  slug: string;
  titleId: string;
  contentId: string;
  titleEn?: string | null;
  contentEn?: string | null;
};

const PAGE_OPTIONS = [
  { slug: "tentang", name: "Tentang Kami" },
  { slug: "legal-privasi", name: "Legal: Kebijakan Privasi" },
  { slug: "legal-syarat", name: "Legal: Syarat & Ketentuan" },
  { slug: "legal-penghapusan", name: "Legal: Hak Penghapusan Data" },
  { slug: "legal-sla", name: "Legal: SLA & Garansi Uptime" },
];

export default function AdminPages() {
  const [pages, setPages] = useState<PageEntry[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [formData, setFormData] = useState({ titleId: "", contentId: "", titleEn: "", contentEn: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/admin/pages")
      .then((r) => r.json())
      .then((data) => {
        setPages(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSelect = (slug: string) => {
    setSelectedSlug(slug);
    setError("");
    setSuccess("");
    const exist = pages.find((p) => p.slug === slug);
    if (exist) {
      setFormData({
        titleId: exist.titleId,
        contentId: exist.contentId,
        titleEn: exist.titleEn || "",
        contentEn: exist.contentEn || "",
      });
    } else {
      setFormData({ titleId: "", contentId: "", titleEn: "", contentEn: "" });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: selectedSlug, ...formData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess("Halaman berhasil disimpan.");
      const newPages = pages.filter((p) => p.slug !== selectedSlug);
      setPages([...newPages, data.page]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan halaman.");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateAI = async () => {
    setAiLoading(true);
    setError("");
    try {
      const pName = PAGE_OPTIONS.find((p) => p.slug === selectedSlug)?.name || selectedSlug;
      const res = await fetch("/api/admin/pages/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: `Halaman: ${pName}` }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghubungi layanan AI.");

      setFormData((prev) => ({
        ...prev,
        titleId: data.titleId || prev.titleId,
        contentId: data.contentId || prev.contentId,
        titleEn: data.titleEn || prev.titleEn,
        contentEn: data.contentEn || prev.contentEn,
      }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menghasilkan konten dengan AI.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return <main className="p-6 lg:p-8 max-w-5xl mx-auto text-sm text-on-surface-variant">Memuat halaman...</main>;
  }

  return (
    <main className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Manajemen Konten Page
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Kelola konten halaman statis seperti Tentang Kami dan dokumen Legal (format HTML).
        </p>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {PAGE_OPTIONS.map((opt) => (
          <button
            key={opt.slug}
            type="button"
            onClick={() => handleSelect(opt.slug)}
            className={`min-h-[40px] px-4 py-2 rounded-full border border-carbon font-label-md text-sm transition-colors ${
              selectedSlug === opt.slug
                ? "bg-carbon text-paper-white font-bold"
                : "bg-paper-white text-carbon hover:bg-sky-wash"
            }`}
          >
            {opt.name}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="mb-4 p-3.5 bg-error-container text-on-error-container rounded-xl border border-error text-sm font-semibold">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="mb-4 p-3.5 bg-mint-pop/25 text-carbon rounded-xl border border-carbon text-sm font-semibold">
          {success}
        </div>
      )}

      {selectedSlug ? (
        <form
          onSubmit={handleSave}
          className="bg-paper-white p-6 rounded-2xl border border-carbon/20 flex flex-col gap-5"
        >
          <div className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-carbon/15">
            <h2 className="font-headline-sm text-headline-sm text-carbon">
              Edit: {PAGE_OPTIONS.find((p) => p.slug === selectedSlug)?.name}
            </h2>
            <button
              type="button"
              onClick={handleGenerateAI}
              disabled={aiLoading}
              className="min-h-[38px] px-4 py-1.5 bg-sunburst border border-carbon rounded-xl font-bold text-xs text-carbon hover:bg-sunburst/80 disabled:opacity-50"
            >
              {aiLoading ? "Menulis..." : "Generate Draf dengan AI Pega"}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 border-b border-carbon/15 pb-2">
                <span className="px-2 py-0.5 rounded bg-mint-pop border border-carbon text-[11px] font-bold text-carbon">
                  ID
                </span>
                <h3 className="font-bold text-carbon text-sm">Versi Indonesia</h3>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="page-title-id" className="font-bold text-xs text-carbon">
                  Judul Halaman (ID)
                </label>
                <input
                  id="page-title-id"
                  required
                  value={formData.titleId}
                  onChange={(e) => setFormData({ ...formData, titleId: e.target.value })}
                  className="min-h-[42px] px-3.5 py-2 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white"
                />
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <label htmlFor="page-content-id" className="font-bold text-xs text-carbon">
                  Konten HTML (ID)
                </label>
                <textarea
                  id="page-content-id"
                  required
                  value={formData.contentId}
                  onChange={(e) => setFormData({ ...formData, contentId: e.target.value })}
                  className="w-full flex-1 min-h-[280px] px-3.5 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-sm font-mono"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 border-b border-carbon/15 pb-2">
                <span className="px-2 py-0.5 rounded bg-sky-wash border border-carbon text-[11px] font-bold text-carbon">
                  EN
                </span>
                <h3 className="font-bold text-carbon text-sm">English Version (Opsional)</h3>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="page-title-en" className="font-bold text-xs text-carbon">
                  Page Title (EN)
                </label>
                <input
                  id="page-title-en"
                  value={formData.titleEn}
                  onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                  className="min-h-[42px] px-3.5 py-2 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white"
                />
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <label htmlFor="page-content-en" className="font-bold text-xs text-carbon">
                  HTML Content (EN)
                </label>
                <textarea
                  id="page-content-en"
                  value={formData.contentEn}
                  onChange={(e) => setFormData({ ...formData, contentEn: e.target.value })}
                  className="w-full flex-1 min-h-[280px] px-3.5 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-sm font-mono"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[46px] w-full py-2.5 bg-carbon text-paper-white font-bold rounded-xl hover:bg-primary transition-colors disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Halaman"}
          </button>
        </form>
      ) : (
        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-8 text-center text-sm text-on-surface-variant">
          Pilih salah satu halaman di atas untuk mulai menyunting kontennya.
        </div>
      )}
    </main>
  );
}
