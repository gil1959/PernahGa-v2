"use client";
import { useState, useEffect, useRef } from "react";

const CATEGORY_COLORS: Record<string, string> = {
  "WhatsApp Marketing": "lavender",
  "Instagram Growth": "sunburst",
  "AI untuk Bisnis": "mint-pop",
  "Studi Kasus UMKM": "sky-wash",
  "Strategi Bisnis": "lavender",
  "Tips & Trik": "sunburst",
};

const CATEGORIES = Object.keys(CATEGORY_COLORS);

const ALL_GEN_CATEGORIES = [
  "WhatsApp Marketing",
  "Instagram Growth",
  "AI untuk Bisnis",
  "Studi Kasus UMKM",
  "Strategi Bisnis",
  "Tips & Trik",
  "Teknologi Digital",
  "Tren Viral UMKM",
  "E-Commerce",
  "Produktivitas",
];

const EMPTY_FORM = {
  title: "", category: CATEGORIES[0], summary: "", content: "",
  author: "Tim Riset PernahGa", published: false, readMinutes: 5,
  seoTitle: "", metaKeywords: "", metaDescription: "",
  socialTitle: "", socialDesc: "", tags: "",
};

type Post = typeof EMPTY_FORM & { id: string; slug: string; createdAt: string; featuredColor: string; };

type Tab = "content" | "seo";

export default function BlogManager() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("content");
  const [showForm, setShowForm] = useState(false);
  const [showGenModal, setShowGenModal] = useState(false);
  const [genCategory, setGenCategory] = useState(ALL_GEN_CATEGORIES[0]);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  const fetchPosts = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/blog");
    const data = await res.json();
    setPosts(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchPosts(); }, []);

  const openNew = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setTab("content");
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const handleGenerateWithAI = async () => {
    setGenerating(true);
    setGenError("");
    try {
      const res = await fetch("/api/admin/blog/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: genCategory }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal generate.");
      setForm({
        title: data.title || "",
        category: CATEGORIES.includes(data.category) ? data.category : CATEGORIES[0],
        summary: data.summary || "",
        content: data.content || "",
        author: data.author || "Tim Riset PernahGa",
        published: false,
        readMinutes: data.readMinutes || 5,
        seoTitle: data.seoTitle || "",
        metaKeywords: data.metaKeywords || "",
        metaDescription: data.metaDescription || "",
        socialTitle: data.socialTitle || "",
        socialDesc: data.socialDesc || "",
        tags: data.tags || "",
      });
      setEditId(null);
      setShowGenModal(false);
      setShowForm(true);
      setTab("content");
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e: any) {
      setGenError(e.message || "Terjadi kesalahan.");
    } finally {
      setGenerating(false);
    }
  };

  const openEdit = async (id: string) => {
    const res = await fetch(`/api/admin/blog/${id}`);
    const data = await res.json();
    setForm({
      title: data.title, category: data.category, summary: data.summary,
      content: data.content, author: data.author, published: data.published,
      readMinutes: data.readMinutes, seoTitle: data.seoTitle || "",
      metaKeywords: data.metaKeywords || "", metaDescription: data.metaDescription || "",
      socialTitle: data.socialTitle || "", socialDesc: data.socialDesc || "",
      tags: data.tags || "",
    });
    setEditId(id);
    setTab("content");
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const handleSave = async () => {
    if (!form.title || !form.category || !form.summary || !form.content) {
      alert("Judul, kategori, ringkasan, dan isi wajib diisi.");
      return;
    }
    setSaving(true);
    const url = editId ? `/api/admin/blog/${editId}` : "/api/admin/blog";
    const method = editId ? "PUT" : "POST";
    const res = await fetch(url, {
      method, headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setEditId(null);
      setForm(EMPTY_FORM);
      await fetchPosts();
    } else {
      const d = await res.json();
      alert(d.error || "Gagal menyimpan.");
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus artikel ini?")) return;
    setDeleting(id);
    await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
    await fetchPosts();
    setDeleting(null);
  };

  const f = (k: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  return (
    <div className="space-y-space-lg">
      {/* Generate AI Modal */}
      {showGenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-carbon/60 backdrop-blur-sm p-4">
          <div className="bg-paper-white border border-carbon rounded-lg shadow-[6px_6px_0px_#000] w-full max-w-md">
            <div className="flex items-center justify-between px-space-lg py-space-md border-b border-carbon">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-carbon tracking-tight">Generate Artikel dengan Pega</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Pilih kategori, AI akan menulis artikel lengkap dari judul sampai SEO</p>
              </div>
              <button onClick={() => { setShowGenModal(false); setGenError(""); }}
                className="text-on-surface-variant hover:text-carbon transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="p-space-lg space-y-space-md">
              <div className="flex flex-col gap-1.5">
                <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Pilih Kategori Artikel</label>
                <div className="grid grid-cols-2 gap-space-xs">
                  {ALL_GEN_CATEGORIES.map(cat => (
                    <button key={cat} type="button" onClick={() => setGenCategory(cat)}
                      className={`px-space-sm py-2.5 rounded-lg border text-left font-label-sm text-label-sm transition-all text-[12px] ${genCategory === cat ? "bg-carbon text-paper-white border-carbon shadow-[2px_2px_0px_rgba(0,0,0,0.3)]" : "bg-paper-white text-carbon border-carbon hover:bg-surface shadow-[1px_1px_0px_#000]"}`}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-surface border border-carbon/20 rounded-lg p-space-sm">
                <p className="font-label-sm text-[11px] text-on-surface-variant uppercase tracking-wider mb-1">Akan digenerate otomatis:</p>
                <div className="flex flex-wrap gap-1.5">
                  {["Judul", "Kategori", "Ringkasan", "Isi Artikel (HTML)", "Penulis", "Tags", "SEO Title", "Meta Description", "Meta Keywords", "Judul Sosial", "Deskripsi Sosial"].map(item => (
                    <span key={item} className="px-2 py-0.5 rounded-full bg-mint-pop border border-carbon text-[10px] font-semibold text-carbon uppercase tracking-wide">{item}</span>
                  ))}
                </div>
              </div>

              {genError && (
                <div className="bg-sunburst border border-carbon rounded-lg px-space-md py-space-sm">
                  <p className="font-body-sm text-body-sm text-carbon">{genError}</p>
                </div>
              )}

              <div className="flex items-center gap-space-sm pt-space-xs">
                <button onClick={() => { setShowGenModal(false); setGenError(""); }}
                  className="flex-1 py-2.5 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-y-0.5 transition-all">
                  Batal
                </button>
                <button onClick={handleGenerateWithAI} disabled={generating}
                  className="flex-1 py-2.5 rounded-full border border-carbon bg-sunburst text-carbon font-label-md text-label-md shadow-[3px_3px_0px_#000] hover:shadow-[1px_1px_0px_#000] hover:translate-y-0.5 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                  {generating ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                      </svg>
                      Sedang Generate...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                      </svg>
                      Generate dengan Pega
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-space-sm">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-carbon tracking-tight">Manajemen Blog</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{posts.length} artikel tersimpan</p>
        </div>
        <div className="flex items-center gap-space-sm">
          <button onClick={() => { setShowGenModal(true); setGenError(""); }}
            className="inline-flex items-center gap-2 px-space-lg py-2.5 rounded-full bg-sunburst text-carbon font-label-md text-label-md border border-carbon shadow-[3px_3px_0px_#000] hover:shadow-[1px_1px_0px_#000] hover:translate-y-0.5 transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
            </svg>
            Generate dengan Pega
          </button>
          <button onClick={openNew}
            className="inline-flex items-center gap-2 px-space-lg py-2.5 rounded-full bg-carbon text-paper-white font-label-md text-label-md border border-carbon shadow-[3px_3px_0px_#000] hover:shadow-[1px_1px_0px_#000] hover:translate-y-0.5 transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Artikel Baru
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div ref={formRef} className="bg-paper-white border border-carbon rounded-lg shadow-[4px_4px_0px_#000] overflow-hidden">
          {/* Form Header */}
          <div className="flex items-center justify-between px-space-lg py-space-md border-b border-carbon bg-surface">
            <h2 className="font-headline-sm text-headline-sm text-carbon">{editId ? "Edit Artikel" : "Artikel Baru"}</h2>
            <div className="flex items-center gap-space-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="font-label-sm text-label-sm text-carbon">Publikasikan</span>
                <button type="button"
                  onClick={() => setForm(p => ({ ...p, published: !p.published }))}
                  className={`relative w-11 h-6 rounded-full border border-carbon transition-colors ${form.published ? "bg-mint-pop" : "bg-surface-container"}`}>
                  <span className={`absolute top-0.5 w-5 h-5 rounded-full border border-carbon bg-paper-white transition-transform ${form.published ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </label>
              <button onClick={() => setShowForm(false)} className="text-on-surface-variant hover:text-carbon transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>

          {/* Tab Toggle */}
          <div className="flex border-b border-carbon">
            {(["content", "seo"] as Tab[]).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-space-lg py-3 font-label-md text-label-md border-r border-carbon transition-colors ${tab === t ? "bg-carbon text-paper-white" : "bg-paper-white text-carbon hover:bg-surface"}`}>
                {t === "content" ? "Konten Artikel" : "SEO & Sosial Media"}
              </button>
            ))}
          </div>

          <div className="p-space-lg space-y-space-md">
            {tab === "content" ? (
              <>
                {/* Row 1: Judul + Kategori */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                  <div className="md:col-span-2 flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Judul Artikel *</label>
                    <input value={form.title} onChange={f("title")} placeholder="Masukkan judul artikel..."
                      className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000]" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Kategori *</label>
                    <select value={form.category} onChange={f("category")}
                      className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000]">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                {/* Row 2: Penulis + Waktu Baca */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                  <div className="md:col-span-2 flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Penulis</label>
                    <input value={form.author} onChange={f("author")} placeholder="Nama penulis..."
                      className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000]" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Waktu Baca (menit)</label>
                    <input type="number" min={1} max={60} value={form.readMinutes}
                      onChange={e => setForm(p => ({ ...p, readMinutes: Number(e.target.value) }))}
                      className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000]" />
                  </div>
                </div>

                {/* Ringkasan */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Ringkasan *</label>
                  <textarea value={form.summary} onChange={f("summary")} rows={3}
                    placeholder="Deskripsi singkat artikel yang muncul di kartu blog..."
                    className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000] resize-y" />
                </div>

                {/* Isi Artikel */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Isi Artikel (HTML) *</label>
                  <textarea value={form.content} onChange={f("content")} rows={16}
                    placeholder="Tulis isi artikel dengan tag HTML: <h2>, <p>, <ul>, <li>, <strong>, <blockquote>..."
                    className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-sm text-body-sm text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000] resize-y font-mono" />
                </div>

                {/* Tags */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Tags <span className="normal-case font-normal">(pisah koma)</span></label>
                  <input value={form.tags} onChange={f("tags")} placeholder="umkm, whatsapp, otomasi, ai..."
                    className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000]" />
                </div>
              </>
            ) : (
              <>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Kosongkan jika ingin menggunakan judul dan ringkasan artikel sebagai default.</p>
                
                <div className="grid grid-cols-1 gap-space-md">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">SEO Title</label>
                    <input value={form.seoTitle} onChange={f("seoTitle")} placeholder="Judul yang tampil di Google (60 karakter ideal)..."
                      className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000]" />
                    <span className="font-label-sm text-label-sm text-on-surface-variant">{form.seoTitle.length}/60 karakter</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Meta Description</label>
                    <textarea value={form.metaDescription} onChange={f("metaDescription")} rows={3}
                      placeholder="Deskripsi yang tampil di bawah judul di Google (160 karakter ideal)..."
                      className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000] resize-none" />
                    <span className="font-label-sm text-label-sm text-on-surface-variant">{form.metaDescription.length}/160 karakter</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Meta Keywords <span className="normal-case font-normal">(pisah koma)</span></label>
                    <input value={form.metaKeywords} onChange={f("metaKeywords")} placeholder="umkm, whatsapp marketing, ai bisnis..."
                      className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000]" />
                  </div>

                  <div className="border-t border-carbon/20 pt-space-md grid grid-cols-1 gap-space-md">
                    <h3 className="font-label-md text-label-md text-carbon uppercase tracking-wider">Sosial Media (OG Tags)</h3>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Judul Sosial</label>
                      <input value={form.socialTitle} onChange={f("socialTitle")} placeholder="Judul saat dibagikan di sosial media..."
                        className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000]" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Deskripsi Sosial</label>
                      <textarea value={form.socialDesc} onChange={f("socialDesc")} rows={3}
                        placeholder="Deskripsi saat artikel dibagikan di Instagram, WhatsApp, dll..."
                        className="w-full border border-carbon rounded-lg px-space-md py-2.5 font-body-md text-body-md text-carbon bg-paper-white focus:outline-none focus:shadow-[2px_2px_0px_#000] resize-none" />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-space-sm border-t border-carbon/20">
              <button onClick={() => setShowForm(false)}
                className="px-space-lg py-2.5 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-y-0.5 transition-all">
                Batal
              </button>
              <button onClick={handleSave} disabled={saving}
                className="px-space-xl py-2.5 rounded-full bg-carbon text-paper-white font-label-md text-label-md border border-carbon shadow-[3px_3px_0px_#000] hover:shadow-[1px_1px_0px_#000] hover:translate-y-0.5 transition-all disabled:opacity-60">
                {saving ? "Menyimpan..." : editId ? "Perbarui Artikel" : "Simpan Artikel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post List */}
      <div className="bg-paper-white border border-carbon rounded-lg shadow-[3px_3px_0px_#000] overflow-hidden">
        <div className="px-space-lg py-space-md border-b border-carbon bg-surface">
          <h2 className="font-headline-sm text-headline-sm text-carbon">Daftar Artikel</h2>
        </div>

        {loading ? (
          <div className="p-space-xl text-center text-on-surface-variant font-body-md text-body-md">Memuat data...</div>
        ) : posts.length === 0 ? (
          <div className="p-space-xl text-center">
            <p className="font-body-md text-body-md text-on-surface-variant">Belum ada artikel. Klik "Artikel Baru" untuk mulai menulis.</p>
          </div>
        ) : (
          <div className="divide-y divide-carbon/10">
            {posts.map(post => (
              <div key={post.id} className="flex items-center gap-space-md px-space-lg py-space-md hover:bg-surface transition-colors">
                <div className={`shrink-0 w-2 h-10 rounded-full bg-${post.featuredColor || 'sky-wash'} border border-carbon`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-space-sm flex-wrap">
                    <h3 className="font-label-lg text-label-lg text-carbon truncate">{post.title}</h3>
                    <span className={`shrink-0 px-2 py-0.5 rounded-full border border-carbon bg-${CATEGORY_COLORS[post.category] || 'sky-wash'} font-label-sm text-label-sm text-carbon text-[11px] uppercase tracking-wide`}>
                      {post.category}
                    </span>
                    {post.published ? (
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-mint-pop border border-carbon font-label-sm text-[11px] text-carbon uppercase">Publik</span>
                    ) : (
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-surface-container border border-carbon font-label-sm text-[11px] text-on-surface-variant uppercase">Draft</span>
                    )}
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant truncate mt-0.5">{post.summary}</p>
                  <p className="font-label-sm text-[11px] text-on-surface-variant mt-1">
                    {post.readMinutes} menit baca &nbsp;|&nbsp; {new Date(post.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-space-sm shrink-0">
                  <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer"
                    className="px-space-md py-2 rounded-full border border-carbon bg-sky-wash text-carbon font-label-sm text-label-sm shadow-[2px_2px_0px_#000] hover:shadow-none transition-all text-sm">
                    Preview
                  </a>
                  <button onClick={() => openEdit(post.id)}
                    className="px-space-md py-2 rounded-full border border-carbon bg-paper-white text-carbon font-label-sm text-label-sm shadow-[2px_2px_0px_#000] hover:shadow-none transition-all text-sm">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(post.id)} disabled={deleting === post.id}
                    className="px-space-md py-2 rounded-full border border-carbon bg-paper-white text-carbon font-label-sm text-label-sm shadow-[2px_2px_0px_#000] hover:bg-sunburst hover:shadow-none transition-all text-sm disabled:opacity-50">
                    {deleting === post.id ? "..." : "Hapus"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
