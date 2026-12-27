"use client";

import { useState, useEffect, useRef } from "react";
import { IconCamera, IconClose, IconTrash, IconUpload } from "@/components/Icons";
import type { BlogGalleryImage } from "@/lib/blog-media";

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

type BlogFormState = {
  title: string;
  category: string;
  summary: string;
  content: string;
  author: string;
  published: boolean;
  readMinutes: number;
  seoTitle: string;
  metaKeywords: string;
  metaDescription: string;
  socialTitle: string;
  socialDesc: string;
  tags: string;
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  galleryImages: BlogGalleryImage[];
  seoImageUrl: string;
  seoImageAlt: string;
};

const EMPTY_FORM: BlogFormState = {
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
  imageUrl: "",
  imageAlt: "",
  imageCaption: "",
  galleryImages: [],
  seoImageUrl: "",
  seoImageAlt: "",
};

type Post = BlogFormState & {
  id: string;
  slug: string;
  createdAt: string;
  featuredColor: string;
};

type Tab = "content" | "media" | "seo";

export default function BlogManager() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<BlogFormState>(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("content");
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState("");
  const [mediaNotice, setMediaNotice] = useState("");
  const [uploadingTarget, setUploadingTarget] = useState<"" | "thumb" | "gallery" | "seo">("");
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [showGenModal, setShowGenModal] = useState(false);
  const [genCategory, setGenCategory] = useState(ALL_GEN_CATEGORIES[0]);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  const fetchPosts = async () => {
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
    setMediaNotice("");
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
        ...EMPTY_FORM,
        title: data.title || "",
        category: CATEGORIES.includes(data.category) ? data.category : CATEGORIES[0],
        summary: data.summary || "",
        content: data.content || "",
        author: data.author || "Tim Riset PernahGa",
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
      setMediaNotice("");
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
      title: data.title || "",
      category: data.category || CATEGORIES[0],
      summary: data.summary || "",
      content: data.content || "",
      author: data.author || "Tim Riset PernahGa",
      published: Boolean(data.published),
      readMinutes: data.readMinutes || 5,
      seoTitle: data.seoTitle || "",
      metaKeywords: data.metaKeywords || "",
      metaDescription: data.metaDescription || "",
      socialTitle: data.socialTitle || "",
      socialDesc: data.socialDesc || "",
      tags: data.tags || "",
      imageUrl: data.imageUrl || "",
      imageAlt: data.imageAlt || "",
      imageCaption: data.imageCaption || "",
      galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages : [],
      seoImageUrl: data.seoImageUrl || "",
      seoImageAlt: data.seoImageAlt || "",
    });
    setEditId(id);
    setTab("content");
    setFormError("");
    setMediaNotice("");
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const uploadFiles = async (
    files: FileList | null,
    target: "thumb" | "gallery" | "seo"
  ) => {
    if (!files || files.length === 0) return;
    setFormError("");
    setMediaNotice("");
    setUploadingTarget(target);

    try {
      const fd = new FormData();
      Array.from(files).forEach((file) => fd.append("files", file));

      const res = await fetch("/api/admin/blog/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Gagal mengunggah gambar.");
        return;
      }

      const uploaded: { url: string; originalName: string }[] = data.images || [];
      if (uploaded.length === 0) return;

      if (target === "thumb") {
        setForm((prev) => ({
          ...prev,
          imageUrl: uploaded[0].url,
          imageAlt: prev.imageAlt || prev.title || "",
        }));
        setMediaNotice("Thumbnail utama berhasil diunggah.");
      } else if (target === "seo") {
        setForm((prev) => ({
          ...prev,
          seoImageUrl: uploaded[0].url,
          seoImageAlt: prev.seoImageAlt || prev.imageAlt || prev.title || "",
        }));
        setMediaNotice("Gambar SEO (OpenGraph) berhasil diunggah.");
      } else {
        const added: BlogGalleryImage[] = uploaded.map((img, i) => ({
          url: img.url,
          alt: form.title ? `${form.title} foto ${form.galleryImages.length + i + 1}` : "",
          caption: "",
        }));
        setForm((prev) => ({
          ...prev,
          galleryImages: [...prev.galleryImages, ...added],
        }));
        setMediaNotice(`${added.length} foto berhasil ditambahkan ke galeri artikel.`);
      }
    } catch {
      setFormError("Terjadi kesalahan jaringan saat mengunggah gambar.");
    } finally {
      setUploadingTarget("");
    }
  };

  const addGalleryByUrl = () => {
    const clean = newGalleryUrl.trim();
    if (!clean) return;
    setForm((prev) => ({
      ...prev,
      galleryImages: [
        ...prev.galleryImages,
        {
          url: clean,
          alt: prev.title ? `${prev.title} foto ${prev.galleryImages.length + 1}` : "",
          caption: "",
        },
      ],
    }));
    setNewGalleryUrl("");
    setMediaNotice("Foto ditambahkan ke galeri artikel.");
  };

  const updateGalleryItem = (index: number, patch: Partial<BlogGalleryImage>) => {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.map((item, i) =>
        i === index ? { ...item, ...patch } : item
      ),
    }));
  };

  const removeGalleryItem = (index: number) => {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== index),
    }));
  };

  const moveGalleryItem = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= form.galleryImages.length) return;
    setForm((prev) => {
      const copy = [...prev.galleryImages];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return { ...prev, galleryImages: copy };
    });
  };

  const insertImageIntoContent = (img: BlogGalleryImage) => {
    const safeAlt = (img.alt || form.title || "Ilustrasi artikel PernahGa").replace(/"/g, "&quot;");
    const captionHtml = img.caption
      ? `<figcaption>${img.caption.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</figcaption>`
      : "";
    const snippet = `\n<figure>\n  <img src="${img.url}" alt="${safeAlt}" loading="lazy" />\n  ${captionHtml}\n</figure>\n`;
    setForm((prev) => ({ ...prev, content: `${prev.content}${snippet}` }));
    setMediaNotice("Tag gambar HTML sudah disisipkan ke akhir isi artikel.");
  };

  const handleSave = async () => {
    setFormError("");
    if (!form.title || !form.category || !form.summary || !form.content) {
      setFormError("Judul, kategori, ringkasan, dan isi artikel wajib diisi.");
      setTab("content");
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
    (k: keyof BlogFormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }));

  const effectiveSeoImage = form.seoImageUrl || form.imageUrl;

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
            {posts.length} artikel tersimpan · Mendukung thumbnail, galeri multi foto, dan SEO gambar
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

          <div className="flex flex-wrap border-b border-carbon/15">
            {(
              [
                { id: "content", label: "Konten Artikel" },
                {
                  id: "media",
                  label: `Foto & Galeri (${(form.imageUrl ? 1 : 0) + form.galleryImages.length})`,
                },
                { id: "seo", label: "SEO & Gambar Sosial" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-5 py-3 font-label-md text-sm border-r border-carbon/15 transition-colors ${
                  tab === t.id
                    ? "bg-carbon text-paper-white font-bold"
                    : "bg-paper-white text-carbon hover:bg-surface-container-low"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-6 space-y-5">
            {formError && (
              <div
                role="alert"
                className="p-3.5 bg-error-container text-on-error-container rounded-xl border border-error text-sm font-semibold"
              >
                {formError}
              </div>
            )}
            {mediaNotice && (
              <div
                role="status"
                className="p-3.5 bg-mint-pop/25 text-carbon rounded-xl border border-carbon text-sm font-semibold"
              >
                {mediaNotice}
              </div>
            )}

            {tab === "content" && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 flex flex-col gap-1.5">
                    <label
                      htmlFor="blog-title"
                      className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                    >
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
                    <label
                      htmlFor="blog-cat"
                      className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                    >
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
                    <label
                      htmlFor="blog-author"
                      className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                    >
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
                    <label
                      htmlFor="blog-read"
                      className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                    >
                      Waktu Baca (menit)
                    </label>
                    <input
                      id="blog-read"
                      type="number"
                      min={1}
                      max={60}
                      value={form.readMinutes}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, readMinutes: Number(e.target.value) }))
                      }
                      className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white focus:outline-none focus:ring-2 focus:ring-secondary"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="blog-summary"
                    className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                  >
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
                  <label
                    htmlFor="blog-content"
                    className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                  >
                    Isi Artikel (HTML) *
                  </label>
                  <textarea
                    id="blog-content"
                    value={form.content}
                    onChange={f("content")}
                    rows={14}
                    placeholder="Tulis isi artikel dengan tag HTML: <h2>, <p>, <ul>, <li>, <strong>, <figure>..."
                    className="w-full border border-carbon rounded-xl px-3.5 py-2.5 text-sm text-carbon bg-surface-container-low focus:bg-paper-white focus:outline-none focus:ring-2 focus:ring-secondary resize-y font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="blog-tags"
                    className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                  >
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
            )}

            {tab === "media" && (
              <div className="space-y-6">
                {/* Thumbnail Utama */}
                <div className="p-5 rounded-2xl border border-carbon bg-surface-container-low space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-sunburst border border-carbon flex items-center justify-center text-carbon">
                        <IconCamera className="w-4 h-4" />
                      </span>
                      <div>
                        <h3 className="font-headline-sm text-base text-carbon">
                          Thumbnail Utama Artikel
                        </h3>
                        <p className="text-xs text-on-surface-variant">
                          Tampil di kartu daftar blog, header artikel, sitemap gambar, dan default
                          gambar SEO.
                        </p>
                      </div>
                    </div>

                    <label className="min-h-[38px] px-4 py-2 rounded-full border border-carbon bg-carbon text-paper-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer hover:bg-primary hover:border-primary shrink-0">
                      <IconUpload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingTarget === "thumb" ? "Mengunggah..." : "Unggah Thumbnail"}
                      </span>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp"
                        className="hidden"
                        disabled={uploadingTarget !== ""}
                        onChange={(e) => void uploadFiles(e.target.files, "thumb")}
                      />
                    </label>
                  </div>

                  {form.imageUrl && (
                    <div className="relative rounded-xl overflow-hidden border border-carbon bg-paper-white max-w-md">
                      <img
                        src={form.imageUrl}
                        alt={form.imageAlt || form.title || "Pratinjau thumbnail"}
                        className="w-full h-52 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            imageUrl: "",
                            imageAlt: "",
                            imageCaption: "",
                          }))
                        }
                        className="absolute top-2.5 right-2.5 px-3 py-1 rounded-full border border-carbon bg-paper-white text-xs font-bold text-on-error-container hover:bg-error-container"
                      >
                        Hapus Thumbnail
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label htmlFor="thumb-url" className="text-xs font-bold text-carbon">
                        URL Gambar Thumbnail (atau unggah file di atas)
                      </label>
                      <input
                        id="thumb-url"
                        value={form.imageUrl}
                        onChange={f("imageUrl")}
                        placeholder="/api/media/blog/... atau https://..."
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border border-carbon bg-paper-white text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="thumb-alt" className="text-xs font-bold text-carbon">
                        Alt Text SEO Thumbnail *
                      </label>
                      <input
                        id="thumb-alt"
                        value={form.imageAlt}
                        onChange={f("imageAlt")}
                        placeholder="Deskripsi singkat gambar untuk Google Images & aksesibilitas"
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border border-carbon bg-paper-white text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="thumb-cap" className="text-xs font-bold text-carbon">
                        Caption Thumbnail (Opsional)
                      </label>
                      <input
                        id="thumb-cap"
                        value={form.imageCaption}
                        onChange={f("imageCaption")}
                        placeholder="Keterangan gambar di bawah foto artikel"
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border border-carbon bg-paper-white text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Foto Tambahan / Galeri Artikel */}
                <div className="p-5 rounded-2xl border border-carbon/25 bg-paper-white space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-headline-sm text-base text-carbon">
                        Foto Tambahan &amp; Galeri Artikel (Multi Foto)
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        Unggah beberapa foto sekaligus. Setiap foto tampil pada galeri artikel,
                        terindeks JSON-LD ImageObject, dan bisa disisipkan ke dalam isi HTML.
                      </p>
                    </div>

                    <label className="min-h-[38px] px-4 py-2 rounded-full border border-carbon bg-mint-pop text-carbon text-xs font-bold inline-flex items-center gap-2 cursor-pointer hover:bg-sunburst shrink-0">
                      <IconUpload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingTarget === "gallery"
                          ? "Mengunggah..."
                          : "Unggah Beberapa Foto"}
                      </span>
                      <input
                        type="file"
                        multiple
                        accept=".png,.jpg,.jpeg,.webp"
                        className="hidden"
                        disabled={uploadingTarget !== ""}
                        onChange={(e) => void uploadFiles(e.target.files, "gallery")}
                      />
                    </label>
                  </div>

                  {/* Add by URL */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newGalleryUrl}
                      onChange={(e) => setNewGalleryUrl(e.target.value)}
                      placeholder="Atau tempel URL foto tambahan (https://...)"
                      className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl border border-carbon/40 bg-surface-container-low text-sm"
                    />
                    <button
                      type="button"
                      onClick={addGalleryByUrl}
                      className="min-h-[40px] px-4 py-2 rounded-xl border border-carbon bg-paper-white text-carbon text-xs font-bold hover:bg-soft-mist shrink-0"
                    >
                      + Tambah URL Foto
                    </button>
                  </div>

                  {form.galleryImages.length === 0 ? (
                    <p className="text-xs text-on-surface-variant p-4 rounded-xl border border-dashed border-carbon/30 text-center">
                      Belum ada foto tambahan. Unggah satu atau banyak foto sekaligus menggunakan
                      tombol di atas.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {form.galleryImages.map((img, idx) => (
                        <div
                          key={`${img.url}-${idx}`}
                          className="border border-carbon/30 rounded-xl overflow-hidden bg-surface-container-low flex flex-col"
                        >
                          <img
                            src={img.url}
                            alt={img.alt || `Foto galeri ${idx + 1}`}
                            className="w-full h-40 object-cover bg-paper-white border-b border-carbon/15"
                          />
                          <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                            <div className="space-y-2">
                              <input
                                type="text"
                                value={img.alt}
                                onChange={(e) => updateGalleryItem(idx, { alt: e.target.value })}
                                placeholder="Alt Text SEO foto ini..."
                                className="w-full min-h-[36px] px-3 py-1.5 rounded-lg border border-carbon/30 bg-paper-white text-xs"
                              />
                              <input
                                type="text"
                                value={img.caption || ""}
                                onChange={(e) =>
                                  updateGalleryItem(idx, { caption: e.target.value })
                                }
                                placeholder="Caption foto (opsional)..."
                                className="w-full min-h-[36px] px-3 py-1.5 rounded-lg border border-carbon/30 bg-paper-white text-xs"
                              />
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-carbon/15">
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((p) => ({
                                    ...p,
                                    imageUrl: img.url,
                                    imageAlt: img.alt || p.imageAlt,
                                    imageCaption: img.caption || p.imageCaption,
                                  }))
                                }
                                className="px-2.5 py-1 rounded-lg border border-carbon/30 bg-paper-white text-[11px] font-bold text-carbon hover:bg-sunburst"
                              >
                                Jadikan Thumbnail
                              </button>
                              <button
                                type="button"
                                onClick={() => insertImageIntoContent(img)}
                                className="px-2.5 py-1 rounded-lg border border-carbon/30 bg-sky-wash text-[11px] font-bold text-carbon hover:bg-mint-pop"
                              >
                                Sisipkan ke Isi
                              </button>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveGalleryItem(idx, -1)}
                                className="px-2 py-1 rounded-lg border border-carbon/20 bg-paper-white text-[11px] font-bold disabled:opacity-40"
                              >
                                Naik
                              </button>
                              <button
                                type="button"
                                disabled={idx === form.galleryImages.length - 1}
                                onClick={() => moveGalleryItem(idx, 1)}
                                className="px-2 py-1 rounded-lg border border-carbon/20 bg-paper-white text-[11px] font-bold disabled:opacity-40"
                              >
                                Turun
                              </button>
                              <button
                                type="button"
                                onClick={() => removeGalleryItem(idx)}
                                aria-label="Hapus foto galeri"
                                className="ml-auto p-1.5 rounded-lg border border-error/40 bg-error-container text-on-error-container hover:bg-error hover:text-paper-white"
                              >
                                <IconTrash className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "seo" && (
              <div className="space-y-5">
                <p className="text-sm text-on-surface-variant">
                  Kosongkan kolom opsional jika ingin memakai judul, ringkasan, dan thumbnail utama
                  artikel sebagai default SEO &amp; OpenGraph.
                </p>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="seo-title"
                    className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                  >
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
                  <label
                    htmlFor="seo-desc"
                    className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                  >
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
                  <label
                    htmlFor="seo-kw"
                    className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                  >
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
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-label-md text-sm text-carbon uppercase tracking-wider font-bold">
                        SEO Gambar &amp; Sosial Media (OpenGraph / Twitter Card)
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        Rasio ideal 1200x630 px. Jika kosong otomatis memakai Thumbnail Utama.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {form.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              seoImageUrl: p.imageUrl,
                              seoImageAlt: p.imageAlt || p.title,
                            }))
                          }
                          className="min-h-[36px] px-3 py-1.5 rounded-full border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist"
                        >
                          Pakai Thumbnail Utama
                        </button>
                      )}
                      <label className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-carbon bg-sky-wash text-carbon text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-mint-pop">
                        <IconUpload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingTarget === "seo" ? "Mengunggah..." : "Unggah Gambar SEO"}
                        </span>
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp"
                          className="hidden"
                          disabled={uploadingTarget !== ""}
                          onChange={(e) => void uploadFiles(e.target.files, "seo")}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="seo-img-url"
                        className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                      >
                        URL Gambar SEO (OG &amp; Twitter Image)
                      </label>
                      <input
                        id="seo-img-url"
                        value={form.seoImageUrl}
                        onChange={f("seoImageUrl")}
                        placeholder="Otomatis dari Thumbnail jika dikosongkan"
                        className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-sm text-carbon bg-surface-container-low focus:bg-paper-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="seo-img-alt"
                        className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                      >
                        Alt Text Gambar SEO (og:image:alt)
                      </label>
                      <input
                        id="seo-img-alt"
                        value={form.seoImageAlt}
                        onChange={f("seoImageAlt")}
                        placeholder="Deskripsi gambar untuk pratinjau sosial media"
                        className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-sm text-carbon bg-surface-container-low focus:bg-paper-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="og-title"
                      className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                    >
                      Judul Sosial (og:title)
                    </label>
                    <input
                      id="og-title"
                      value={form.socialTitle}
                      onChange={f("socialTitle")}
                      className="min-h-[42px] w-full border border-carbon rounded-xl px-3.5 py-2 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="og-desc"
                      className="font-label-sm text-xs text-carbon uppercase tracking-wider font-bold"
                    >
                      Deskripsi Sosial (og:description)
                    </label>
                    <textarea
                      id="og-desc"
                      value={form.socialDesc}
                      onChange={f("socialDesc")}
                      rows={3}
                      className="w-full border border-carbon rounded-xl px-3.5 py-2.5 text-[15px] text-carbon bg-surface-container-low focus:bg-paper-white resize-none"
                    />
                  </div>

                  {/* Live Social Card Preview */}
                  <div className="p-4 rounded-xl border border-carbon/25 bg-surface-container-low space-y-2">
                    <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                      Pratinjau Kartu Share WhatsApp / Facebook / X
                    </p>
                    <div className="max-w-md rounded-xl border border-carbon/30 bg-paper-white overflow-hidden">
                      {effectiveSeoImage ? (
                        <img
                          src={effectiveSeoImage}
                          alt={form.seoImageAlt || form.imageAlt || form.title || "SEO Preview"}
                          className="w-full h-44 object-cover border-b border-carbon/15"
                        />
                      ) : (
                        <div className="w-full h-32 bg-sky-wash/60 border-b border-carbon/15 flex items-center justify-center text-xs text-on-surface-variant">
                          Belum ada Thumbnail / Gambar SEO
                        </div>
                      )}
                      <div className="p-3.5">
                        <p className="text-[11px] text-on-surface-variant uppercase">pernahga.com</p>
                        <p className="font-bold text-sm text-carbon line-clamp-2 mt-0.5">
                          {form.socialTitle || form.seoTitle || form.title || "Judul Artikel Anda"}
                        </p>
                        <p className="text-xs text-on-surface-variant line-clamp-2 mt-1">
                          {form.socialDesc ||
                            form.metaDescription ||
                            form.summary ||
                            "Deskripsi pratinjau artikel tampil di sini."}
                        </p>
                      </div>
                    </div>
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
          <div className="p-10 text-center text-on-surface-variant text-sm">
            Memuat daftar artikel...
          </div>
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
              const photoCount = (post.imageUrl ? 1 : 0) + (post.galleryImages?.length || 0);
              return (
                <div
                  key={post.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 hover:bg-surface-container-low/50 transition-colors"
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.imageAlt || post.title}
                        className="w-16 h-12 rounded-lg object-cover border border-carbon/30 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-12 rounded-lg border border-carbon/20 bg-surface-container-low flex items-center justify-center text-on-surface-variant shrink-0">
                        <IconCamera className="w-4 h-4" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-label-lg text-base text-carbon truncate">
                          {post.title}
                        </h3>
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
                        {post.readMinutes} menit baca · {photoCount} foto ·{" "}
                        {new Date(post.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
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
