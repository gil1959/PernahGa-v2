"use client";

import { useCallback, useEffect, useState } from "react";
import { formatRupiah } from "@/lib/sanitize";
import { IconClose, IconShoppingBag, IconTrash } from "@/components/Icons";

type PackageRow = {
  id: string;
  slug: string;
  category: "SUBSCRIPTION" | "PLAYSTORE_UPLOAD";
  name: string;
  badge: string | null;
  description: string;
  price: number;
  isCustomPrice: boolean;
  billingCycle: string;
  features: string[];
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
  includesIcon: boolean;
  includesFeatureGraphic: boolean;
  includesScreenshots: boolean;
  includesPrivacyPolicy: boolean;
  includesStoreListing: boolean;
  unlocksWaCs: boolean;
  unlocksIgContent: boolean;
  unlocksCustomWeb: boolean;
  waCreditQuota: number;
  igCreditQuota: number;
};

type FormState = {
  category: "SUBSCRIPTION" | "PLAYSTORE_UPLOAD";
  name: string;
  badge: string;
  description: string;
  price: string;
  isCustomPrice: boolean;
  billingCycle: string;
  featuresText: string;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: string;
  includesIcon: boolean;
  includesFeatureGraphic: boolean;
  includesScreenshots: boolean;
  includesPrivacyPolicy: boolean;
  includesStoreListing: boolean;
  unlocksWaCs: boolean;
  unlocksIgContent: boolean;
  unlocksCustomWeb: boolean;
  waCreditQuota: string;
  igCreditQuota: string;
};

const EMPTY_FORM: FormState = {
  category: "SUBSCRIPTION",
  name: "",
  badge: "",
  description: "",
  price: "150000",
  isCustomPrice: false,
  billingCycle: "per bulan",
  featuresText: "",
  isPopular: false,
  isActive: true,
  sortOrder: "1",
  includesIcon: false,
  includesFeatureGraphic: false,
  includesScreenshots: false,
  includesPrivacyPolicy: false,
  includesStoreListing: false,
  unlocksWaCs: true,
  unlocksIgContent: false,
  unlocksCustomWeb: false,
  waCreditQuota: "1000",
  igCreditQuota: "0",
};

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState<"ALL" | "SUBSCRIPTION" | "PLAYSTORE_UPLOAD">("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadPackages = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/packages", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.packages)) {
        setPackages(data.packages);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/packages", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data?.packages)) {
          setPackages(data.packages);
        }
      })
      .catch(() => null)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreate = (cat: "SUBSCRIPTION" | "PLAYSTORE_UPLOAD") => {
    setEditId(null);
    setError("");
    setForm({
      ...EMPTY_FORM,
      category: cat,
      billingCycle: cat === "PLAYSTORE_UPLOAD" ? "sekali bayar" : "per bulan",
    });
    setModalOpen(true);
  };

  const openEdit = (pkg: PackageRow) => {
    setEditId(pkg.id);
    setError("");
    setForm({
      category: pkg.category,
      name: pkg.name,
      badge: pkg.badge || "",
      description: pkg.description,
      price: String(pkg.price),
      isCustomPrice: pkg.isCustomPrice,
      billingCycle: pkg.billingCycle,
      featuresText: pkg.features.join("\n"),
      isPopular: pkg.isPopular,
      isActive: pkg.isActive,
      sortOrder: String(pkg.sortOrder),
      includesIcon: pkg.includesIcon,
      includesFeatureGraphic: pkg.includesFeatureGraphic,
      includesScreenshots: pkg.includesScreenshots,
      includesPrivacyPolicy: pkg.includesPrivacyPolicy,
      includesStoreListing: pkg.includesStoreListing,
      unlocksWaCs: Boolean(pkg.unlocksWaCs),
      unlocksIgContent: Boolean(pkg.unlocksIgContent),
      unlocksCustomWeb: Boolean(pkg.unlocksCustomWeb),
      waCreditQuota: String(pkg.waCreditQuota ?? 0),
      igCreditQuota: String(pkg.igCreditQuota ?? 0),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const url = editId ? `/api/admin/packages/${editId}` : "/api/admin/packages";
      const method = editId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price) || 0,
          sortOrder: Number(form.sortOrder) || 0,
          waCreditQuota: Number(form.waCreditQuota) || 0,
          igCreditQuota: Number(form.igCreditQuota) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan paket.");
      } else {
        setModalOpen(false);
        setNotice(editId ? "Paket berhasil diperbarui." : "Paket baru berhasil ditambahkan.");
        await loadPackages();
      }
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (pkg: PackageRow) => {
    if (!window.confirm(`Hapus atau nonaktifkan paket "${pkg.name}"?`)) return;
    setNotice("");
    const res = await fetch(`/api/admin/packages/${pkg.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setNotice(data.message || "Paket berhasil dihapus.");
      await loadPackages();
    }
  };

  const visiblePackages =
    filterCat === "ALL" ? packages : packages.filter((p) => p.category === filterCat);

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-carbon/15 pb-5">
        <div>
          <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
            Manajemen Paket Layanan
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Atur harga paket AI utama dan paket Jasa Upload Google Play Store beserta inklusi aset
            yang menentukan kolom formulir pelanggan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openCreate("SUBSCRIPTION")}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-carbon bg-paper-white text-carbon font-label-md text-xs font-bold hover:bg-soft-mist"
          >
            + Tambah Paket AI
          </button>
          <button
            type="button"
            onClick={() => openCreate("PLAYSTORE_UPLOAD")}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-xs font-bold hover:bg-primary transition-colors"
          >
            + Tambah Paket Play Store
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {(
          [
            { id: "ALL", label: "Semua Paket" },
            { id: "SUBSCRIPTION", label: "Paket Layanan AI" },
            { id: "PLAYSTORE_UPLOAD", label: "Paket Upload Play Store" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterCat(tab.id)}
            className={`min-h-[38px] px-4 py-1.5 rounded-full border border-carbon text-xs font-bold transition-colors ${
              filterCat === tab.id
                ? "bg-carbon text-paper-white"
                : "bg-paper-white text-on-surface-variant hover:text-carbon"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice && (
        <div
          role="status"
          className="mb-5 p-3.5 rounded-xl border border-carbon bg-mint-pop/25 text-carbon text-sm font-semibold"
        >
          {notice}
        </div>
      )}

      {loading ? (
        <div className="p-8 bg-paper-white border border-carbon/20 rounded-2xl text-sm text-on-surface-variant">
          Memuat daftar paket...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visiblePackages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-paper-white border border-carbon/20 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full border border-carbon text-[11px] font-bold ${
                      pkg.category === "PLAYSTORE_UPLOAD"
                        ? "bg-lavender text-carbon"
                        : "bg-sky-wash text-carbon"
                    }`}
                  >
                    {pkg.category === "PLAYSTORE_UPLOAD" ? "Play Store" : "Layanan AI"}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      pkg.isActive
                        ? "bg-mint-pop/40 text-carbon border border-carbon/30"
                        : "bg-soft-mist text-on-surface-variant"
                    }`}
                  >
                    {pkg.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <h2 className="font-headline-sm text-lg text-carbon">{pkg.name}</h2>
                  {pkg.isPopular && (
                    <span className="px-2 py-0.5 rounded-full bg-sunburst border border-carbon text-[10px] font-bold text-carbon">
                      Populer
                    </span>
                  )}
                </div>

                <p className="text-2xl font-extrabold text-carbon tabular-nums mt-1">
                  {pkg.isCustomPrice ? "Harga Kustom" : formatRupiah(pkg.price)}
                  <span className="text-xs font-medium text-on-surface-variant ml-1.5">
                    {pkg.billingCycle}
                  </span>
                </p>

                <p className="text-xs text-on-surface-variant mt-2">{pkg.description}</p>

                {pkg.category === "SUBSCRIPTION" && (
                  <div className="mt-3 p-3 rounded-xl bg-surface-container-low border border-carbon/15 text-xs space-y-1">
                    <p className="font-bold text-carbon">Akses Sidebar &amp; Kuota Kredit:</p>
                    <p className="text-on-surface-variant">
                      WA AI: <strong className="text-carbon">{pkg.unlocksWaCs ? `Buka (${pkg.waCreditQuota} kredit)` : "Terkunci"}</strong>
                    </p>
                    <p className="text-on-surface-variant">
                      IG AI: <strong className="text-carbon">{pkg.unlocksIgContent ? `Buka (${pkg.igCreditQuota} kredit)` : "Terkunci"}</strong> ·
                      Web: <strong className="text-carbon">{pkg.unlocksCustomWeb ? "Buka" : "Terkunci"}</strong>
                    </p>
                  </div>
                )}

                {pkg.category === "PLAYSTORE_UPLOAD" && (
                  <div className="mt-3 p-3 rounded-xl bg-surface-container-low border border-carbon/15 text-xs space-y-1">
                    <p className="font-bold text-carbon">Inklusi Aset Paket:</p>
                    <p className="text-on-surface-variant">
                      Icon: <strong className="text-carbon">{pkg.includesIcon ? "Termasuk" : "Wajib"}</strong> ·
                      Banner: <strong className="text-carbon">{pkg.includesFeatureGraphic ? "Termasuk" : "Wajib"}</strong>
                    </p>
                    <p className="text-on-surface-variant">
                      Screenshot: <strong className="text-carbon">{pkg.includesScreenshots ? "Termasuk" : "Wajib"}</strong> ·
                      Privacy Policy: <strong className="text-carbon">{pkg.includesPrivacyPolicy ? "Termasuk" : "Wajib (URL)"}</strong>
                    </p>
                  </div>
                )}

                <p className="text-[11px] text-on-surface-variant mt-3">
                  {pkg.features.length} poin fitur · Urutan #{pkg.sortOrder}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-carbon/15">
                <button
                  type="button"
                  onClick={() => openEdit(pkg)}
                  className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-carbon bg-paper-white text-carbon text-xs font-bold hover:bg-carbon hover:text-paper-white transition-colors"
                >
                  Edit Paket
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(pkg)}
                  aria-label={`Hapus paket ${pkg.name}`}
                  className="min-h-[38px] w-10 rounded-xl border border-error/40 bg-error-container/50 text-on-error-container flex items-center justify-center hover:bg-error hover:text-paper-white transition-colors"
                >
                  <IconTrash className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-paper-white border-2 border-carbon rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 bg-sky-wash border-b border-carbon flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconShoppingBag className="w-5 h-5 text-carbon" />
                <h2 className="font-headline-sm text-lg text-carbon">
                  {editId ? "Edit Paket Layanan" : "Tambah Paket Layanan Baru"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-lg border border-carbon bg-paper-white flex items-center justify-center"
                aria-label="Tutup modal paket"
              >
                <IconClose className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Kategori Paket</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as "SUBSCRIPTION" | "PLAYSTORE_UPLOAD",
                      }))
                    }
                    className="min-h-[42px] px-3 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                  >
                    <option value="SUBSCRIPTION">Paket Layanan AI (Landing Page)</option>
                    <option value="PLAYSTORE_UPLOAD">Paket Jasa Upload Play Store</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Nama Paket *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Contoh: Starter Publikasi"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Label Badge (Opsional)</label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
                    placeholder="Contoh: Paling Populer"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Siklus Tagihan</label>
                  <input
                    type="text"
                    value={form.billingCycle}
                    onChange={(e) => setForm((p) => ({ ...p, billingCycle: e.target.value }))}
                    placeholder="per bulan / sekali bayar"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Harga (Rupiah)</label>
                  <input
                    type="number"
                    disabled={form.isCustomPrice}
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="199000"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm disabled:opacity-50"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Urutan Tampil</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isCustomPrice}
                    onChange={(e) => setForm((p) => ({ ...p, isCustomPrice: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>Harga Kustom (Arahkan ke WhatsApp)</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPopular}
                    onChange={(e) => setForm((p) => ({ ...p, isPopular: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>Tandai Populer</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>Aktif Tampil di Publik</span>
                </label>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-carbon">Deskripsi Singkat *</label>
                <textarea
                  required
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-carbon">
                  Daftar Keunggulan / Fitur (Satu poin per baris)
                </label>
                <textarea
                  rows={4}
                  value={form.featuresText}
                  onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
                  placeholder={"Publikasi resmi file AAB ke Play Store\nPengecekan kepatuhan kebijakan Google"}
                  className="px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                />
              </div>

              {form.category === "SUBSCRIPTION" && (
                <div className="p-4 rounded-xl border border-carbon bg-sky-wash/35 space-y-3">
                  <p className="text-xs font-bold text-carbon">
                    Akses Sidebar Otomatis &amp; Kuota Kredit Paket
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    Centang fitur yang otomatis terbuka di dashboard user saat membeli paket ini,
                    lalu atur jumlah kredit AI yang didapatkan.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.unlocksWaCs}
                        onChange={(e) => setForm((p) => ({ ...p, unlocksWaCs: e.target.checked }))}
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Buka WhatsApp AI CS</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.unlocksIgContent}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, unlocksIgContent: e.target.checked }))
                        }
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Buka Konten Instagram</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.unlocksCustomWeb}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, unlocksCustomWeb: e.target.checked }))
                        }
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Buka Website Bisnis</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-carbon">
                        Kuota Kredit WhatsApp AI
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.waCreditQuota}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, waCreditQuota: e.target.value }))
                        }
                        placeholder="2500"
                        className="min-h-[40px] px-3 py-1.5 rounded-xl border border-carbon bg-paper-white text-sm font-bold"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-carbon">
                        Kuota Kredit Konten &amp; Foto IG/FB
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.igCreditQuota}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, igCreditQuota: e.target.value }))
                        }
                        placeholder="45"
                        className="min-h-[40px] px-3 py-1.5 rounded-xl border border-carbon bg-paper-white text-sm font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {form.category === "PLAYSTORE_UPLOAD" && (
                <div className="p-4 rounded-xl border border-carbon bg-mint-pop/20 space-y-2.5">
                  <p className="text-xs font-bold text-carbon">
                    Pengaturan Inklusi Aset Play Store (Mengontrol Kolom Form Pelanggan)
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    Centang aset yang sudah termasuk dibuatkan oleh tim. Aset yang tidak dicentang
                    otomatis menjadi kolom wajib unggah atau isi URL bagi pelanggan pasca bayar.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.includesIcon}
                        onChange={(e) => setForm((p) => ({ ...p, includesIcon: e.target.checked }))}
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Termasuk Pembuatan Icon (512x512)</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.includesFeatureGraphic}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, includesFeatureGraphic: e.target.checked }))
                        }
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Termasuk Banner Feature Graphic</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.includesScreenshots}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, includesScreenshots: e.target.checked }))
                        }
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Termasuk Pembuatan Screenshot</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.includesPrivacyPolicy}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, includesPrivacyPolicy: e.target.checked }))
                        }
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Termasuk Pembuatan Privacy Policy</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={form.includesStoreListing}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, includesStoreListing: e.target.checked }))
                        }
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Termasuk Optimasi Store Listing (ASO Dasar)</span>
                    </label>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl border border-error bg-error-container text-on-error-container text-xs font-semibold"
                >
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[42px] px-5 py-2 rounded-xl border border-carbon bg-paper-white text-carbon text-sm font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[42px] px-6 py-2 rounded-xl bg-carbon text-paper-white text-sm font-bold hover:bg-primary disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Paket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
