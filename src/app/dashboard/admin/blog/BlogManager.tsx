"use client";
import { useState, useEffect, useRef } from "react";
import { IconClose } from "@/components/Icons";

const CATEGORY_BG: Record<string, string> = {
  "WhatsApp Marketing": "bg-lavender",
  "Instagram Growth": "bg-sunburst",
  "AI untuk Bisnis": "bg-mint-pop",
  "Studi Kasus UMKM": "bg-sky-wash",
  "Strategi Bisnis": "bg-lavender",
  "Tips & Trik": "bg-sunburst",
};

const CATEGORIES = Object.keys(CATEGORY_BG);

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
  title: "",
  category: CATEGORIES[0],
  summary: "",
  content: "",
  author: "Tim Riset PernahGa",
  published: false,
  readMinutes: 5,
  seoTitle: "",
  metaKeywords: "",
  metaDescription: "",
  socialTitle: "",
  socialDesc: "",
  tags: "",
};

type Post = typeof EMPTY_FORM & {
  id: string;
  slug: string;
  createdAt: string;
  featuredColor: string;
};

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
  const [formError, setFormError] = useState("");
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

  useEffect(() => {
    let active = true;
    fetch("/api/admin/blog")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setPosts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openNew = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setTab("content");
    setFormError("");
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
      if (!res.ok) throw new Error(data.error || "Gagal generate artikel.");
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
      setFormError("");
      setShowForm(true);
      setTab("content");
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e: unknown) {
      setGenError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setGenerating(false);
    }
  };

  const openEdit = async (id: string) => {
    const res = await fetch(`/api/admin/blog/${id}`);
    const data = await res.json();
    setForm({
      title: data.title,
      category: data.category,
      summary: data.summary,
      content: data.content,
      author: data.author,
      published: data.published,
      readMinutes: data.readMinutes,
      seoTitle: data.seoTitle || "",
      metaKeywords: data.metaKeywords || "",
      metaDescription: data.metaDescription || "",
      socialTitle: data.socialTitle || "",
      socialDesc: data.socialDesc || "",
      tags: data.tags || "",
    });
    setEditId(id);
    setTab("content");
    setFormError("");
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const handleSave = async () => {
    setFormError("");
    if (!form.title || !form.category || !form.summary || !form.content) {
      setFormError("Judul, kategori, ringkasan, dan isi artikel wajib diisi.");
      return;
    }
    setSaving(true);
    const url = editId ? `/api/admin/blog/${editId}` : "/api/admin/blog";
    const method = editId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setEditId(null);
      setForm(EMPTY_FORM);
      await fetchPosts();
    } else {
      const d = await res.json();
      setFormError(d.error || "Gagal menyimpan artikel.");
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
    await fetchPosts();
    setDeleting(null);
  };

  const f =
    (k: keyof typeof EMPTY_FORM) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }));

  return (
    <div className="space-y-6">
      {/* Generate AI Modal */}
      {showGenModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-carbon/55 p-4"
        >
          <div className="bg-paper-white border border-carbon rounded-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-carbon/15">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-carbon">
                  Generate Artikel dengan Pega
                </h2>
                <p className="font-body-sm text-xs text-on-surface-variant mt-0.5">
                  Pilih topik utama agar AI menyusun draf artikel beserta metadata SEO.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowGenModal(false);
                  setGenError("");
                }}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-soft-mist"
                aria-label="Tutup modal generate artikel"
              >
                <IconClose className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-col gap-2">
                <span className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                  Pilih Kategori Artikel
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_GEN_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGenCategory(cat)}
                      className={`min-h-[38px] px-3 py-2 rounded-xl border text-left font-label-sm text-xs transition-colors ${
                        genCategory === cat
                          ? "bg-carbon text-paper-white border-carbon font-bold"
                          : "bg-paper-white text-carbon border-carbon/25 hover:border-carbon"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {genError && (
                <div role="alert" className="bg-error-container border border-error rounded-xl px-4 py-3">
                  <p className="font-body-sm text-sm text-on-error-container font-semibold">{genError}</p>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowGenModal(false);
                    setGenError("");
                  }}
                  className="flex-1 min-h-[42px] rounded-xl border border-carbon/30 bg-paper-white text-carbon font-label-md text-sm hover:bg-soft-mist"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleGenerateWithAI}
                  disabled={generating}
                  className="flex-1 min-h-[42px] rounded-xl border border-carbon bg-sunburst text-carbon font-label-md text-sm font-bold hover:bg-sunburst/80 disabled:opacity-60"
                >
                  {generating ? "Menyusun..." : "Generate Draf"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-carbon/15 pb-5">
        <div>
          <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">Manajemen Blog</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {posts.length} artikel tersimpan
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setShowGenModal(true);
              setGenError("");
            }}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sunburst text-carbon font-label-md text-sm font-bold border border-carbon hover:bg-sunburst/80 transition-colors"
          >
            Generate dengan Pega
          </button>
          <button
            type="button"
            onClick={openNew}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-sm font-bold border border-carbon hover:bg-primary hover:border-primary transition-colors"
          >
            + Artikel Baru
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div ref={formRef} className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-carbon/15 bg-surface-container-low">
            <h2 className="font-headline-sm text-headline-sm text-carbon">
              {editId ? "Edit Artikel" : "Artikel Baru"}
            </h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-xs text-carbon font-bold">Publikasikan</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.published}
                  aria-label="Publikasikan artikel"
                  onClick={() => setForm((p) => ({ ...p, published: !p.published }))}
                  className={`relative w-11 h-6 rounded-full border border-carbon transition-colors ${
                    form.published ? "bg-mint-pop" : "bg-surface-container-high"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full border border-carbon bg-paper-white transition-transform ${
                      form.published ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-soft-mist"
                aria-label="Tutup editor artikel"
              >
                <IconClose className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex border-b border-carbon/15">
            {(["content", "seo"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-6 py-3 font-label-md text-sm border-r border-carbon/15 transition-colors ${
                  tab === t
                    ? "bg-carbon text-paper-white font-bold"
                    : "bg-paper-white text-carbon hover:bg-surface-container-low"
                }`}
              >
                {t === "content" ? "Konten Artikel" : "SEO & Sosial Media"}
              </button>
            ))}
          </div>

          <div className="p-6 space-y-5">
            {formError && (
              <div role="alert" className="p-3.5 bg-error-container text-on-error-container rounded-xl border border-error text-sm font-semibold">
                {formError}
              </div>
            )}

            {tab === "content" ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 flex flex-col gap-1.5">
                    <label htmlFor="blog-title" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                      Judul Artikel *
                    </label>
                    <input
                      id="blog-title"
                      value={form.title}
                      onChange={f("title")}
                      placeholder="Masukkan judul artikel..."
                      className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white focus:outline-none focus:ring-2 focus:ring-secondary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="blog-cat" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                      Kategori *
                    </label>
                    <select
                      id="blog-cat"
                      value={form.category}
                      onChange={f("category")}
                      className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white focus:outline-none focus:ring-2 focus:ring-secondary"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 flex flex-col gap-1.5">
                    <label htmlFor="blog-author" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                      Penulis
                    </label>
                    <input
                      id="blog-author"
                      value={form.author}
                      onChange={f("author")}
                      placeholder="Nama penulis..."
                      className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white focus:outline-none focus:ring-2 focus:ring-secondary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="blog-read" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                      Waktu Baca (menit)
                    </label>
                    <input
                      id="blog-read"
                      type="number"
                      min={1}
                      max={60}
                      value={form.readMinutes}
                      onChange={(e) => setForm((p) => ({ ...p, readMinutes: Number(e.target.value) }))}
                      className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white focus:outline-none focus:ring-2 focus:ring-secondary"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="blog-summary" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                    Ringkasan *
                  </label>
                  <textarea
                    id="blog-summary"
                    value={form.summary}
                    onChange={f("summary")}
                    rows={3}
                    placeholder="Deskripsi singkat artikel yang muncul di daftar blog..."
                    className="w-full border border-carbon rounded-xl px-3.5 py-2.5 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white focus:outline-none focus:ring-2 focus:ring-secondary resize-y"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="blog-content" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                    Isi Artikel (HTML) *
                  </label>
                  <textarea
                    id="blog-content"
                    value={form.content}
                    onChange={f("content")}
                    rows={14}
                    placeholder="Tulis isi artikel dengan tag HTML: <h2>, <p>, <ul>, <li>, <strong>..."
                    className="w-full border border-carbon rounded-xl px-3.5 py-2.5 text-sm text-carbon bg-surface-container-low focus:bg-paper-white focus:outline-none focus:ring-2 focus:ring-secondary resize-y font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="blog-tags" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                    Tags <span className="normal-case font-normal">(pisahkan dengan koma)</span>
                  </label>
                  <input
                    id="blog-tags"
                    value={form.tags}
                    onChange={f("tags")}
                    placeholder="umkm, whatsapp, otomasi, ai"
                    className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-on-surface-variant">
                  Kosongkan jika ingin memakai judul dan ringkasan artikel sebagai default.
                </p>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seo-title" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                    SEO Title
                  </label>
                  <input
                    id="seo-title"
                    value={form.seoTitle}
                    onChange={f("seoTitle")}
                    placeholder="Judul di hasil pencarian Google (ideal 60 karakter)"
                    className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white"
                  />
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    {form.seoTitle.length}/60 karakter
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seo-desc" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                    Meta Description
                  </label>
                  <textarea
                    id="seo-desc"
                    value={form.metaDescription}
                    onChange={f("metaDescription")}
                    rows={3}
                    placeholder="Deskripsi singkat untuk mesin pencari (ideal 160 karakter)"
                    className="w-full border border-carbon rounded-xl px-3.5 py-2.5 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white resize-none"
                  />
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    {form.metaDescription.length}/160 karakter
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="seo-kw" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                    Meta Keywords
                  </label>
                  <input
                    id="seo-kw"
                    value={form.metaKeywords}
                    onChange={f("metaKeywords")}
                    placeholder="umkm, whatsapp marketing, ai bisnis"
                    className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white"
                  />
                </div>

                <div className="border-t border-carbon/15 pt-4 space-y-4">
                  <h3 className="font-label-md text-sm text-carbon uppercase tracking-wider font-bold">
                    Sosial Media (OG Tags)
                  </h3>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="og-title" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                      Judul Sosial
                    </label>
                    <input
                      id="og-title"
                      value={form.socialTitle}
                      onChange={f("socialTitle")}
                      className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="og-desc" className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold">
                      Deskripsi Sosial
                    </label>
                    <textarea
                      id="og-desc"
                      value={form.socialDesc}
                      onChange={f("socialDesc")}
                      rows={3}
                      className="w-full border border-carbon rounded-xl px-3.5 py-2.5 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white resize-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-carbon/15">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[42px] px-5 py-2 rounded-xl border border-carbon/30 bg-paper-white text-carbon font-label-md text-sm hover:bg-soft-mist"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="min-h-[42px] px-6 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-sm font-bold hover:bg-primary transition-colors disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : editId ? "Perbarui Artikel" : "Simpan Artikel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post List */}
      <div className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-carbon/15 bg-surface-container-low">
          <h2 className="font-headline-sm text-headline-sm text-carbon">Daftar Artikel</h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-on-surface-variant text-sm">Memuat daftar artikel...</div>
        ) : posts.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-body-md text-body-md text-on-surface-variant mb-4">
              Belum ada artikel tersimpan.
            </p>
            <button
              type="button"
              onClick={openNew}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-sm"
            >
              Tulis Artikel Pertama
            </button>
          </div>
        ) : (
          <div className="divide-y divide-carbon/10">
            {posts.map((post) => {
              const catBg = CATEGORY_BG[post.category] || "bg-sky-wash";
              return (
                <div
                  key={post.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 hover:bg-surface-container-low/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-label-lg text-base text-carbon truncate">{post.title}</h3>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 rounded-full border border-carbon/40 ${catBg} font-label-sm text-carbon text-[11px] font-bold`}
                      >
                        {post.category}
                      </span>
                      {post.published ? (
                        <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-mint-pop/40 border border-carbon/30 text-[11px] font-bold text-carbon">
                          Publik
                        </span>
                      ) : (
                        <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-surface-container border border-carbon/20 text-[11px] font-bold text-on-surface-variant">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="font-body-sm text-sm text-on-surface-variant truncate mt-1">
                      {post.summary}
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
                      {post.readMinutes} menit baca ·{" "}
                      {new Date(post.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] inline-flex items-center px-3.5 py-1.5 rounded-lg border border-carbon/30 bg-sky-wash text-carbon font-label-sm text-xs font-bold hover:border-carbon"
                    >
                      Preview
                    </a>
                    <button
                      type="button"
                      onClick={() => openEdit(post.id)}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-carbon/30 bg-paper-white text-carbon font-label-sm text-xs font-bold hover:border-carbon"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
                      disabled={deleting === post.id}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-error/40 bg-error-container text-on-error-container font-label-sm text-xs font-bold hover:bg-error hover:text-on-error disabled:opacity-50"
                    >
                      {deleting === post.id ? "..." : "Hapus"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
