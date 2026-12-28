"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  IconCheckCircle,
  IconClose,
  IconFileText,
  IconLock,
  IconShield,
  IconTrash,
  IconUpload,
} from "@/components/Icons";

type WorkspaceDoc = {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  contextHint?: "wa" | "ig";
};

export default function BusinessOnboardingModal({
  open,
  onClose,
  onSaved,
  contextHint = "wa",
}: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [workspaceLocked, setWorkspaceLocked] = useState(false);
  const [hasWorkspacePin, setHasWorkspacePin] = useState(false);
  const [unlockPin, setUnlockPin] = useState("");
  const [unlocking, setUnlocking] = useState(false);

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [sopInstructions, setSopInstructions] = useState("");
  const [paymentGuide, setPaymentGuide] = useState("");
  const [brandTone, setBrandTone] = useState("RAMAH");
  const [useSopStrict, setUseSopStrict] = useState(true);
  const [enablePaymentGuidance, setEnablePaymentGuidance] = useState(false);
  const [enableCatalogRecommend, setEnableCatalogRecommend] = useState(true);
  const [enableHumanTakeover, setEnableHumanTakeover] = useState(true);
  const [newWorkspacePin, setNewWorkspacePin] = useState("");
  const [documents, setDocuments] = useState<WorkspaceDoc[]>([]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch("/api/user/workspace", { cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (ok && data?.workspace) {
          const ws = data.workspace;
          setBusinessName(ws.businessName || "");
          setBusinessDescription(ws.businessDescription || "");
          setSopInstructions(ws.sopInstructions || "");
          setPaymentGuide(ws.paymentGuide || "");
          setBrandTone(ws.brandTone || "RAMAH");
          setUseSopStrict(Boolean(ws.useSopStrict));
          setEnablePaymentGuidance(Boolean(ws.enablePaymentGuidance));
          setEnableCatalogRecommend(ws.enableCatalogRecommend !== false);
          setEnableHumanTakeover(ws.enableHumanTakeover !== false);
          setHasWorkspacePin(Boolean(ws.hasWorkspacePin));
          setWorkspaceLocked(Boolean(ws.workspaceLocked));
          setDocuments(Array.isArray(ws.documents) ? ws.documents : []);
        }
      })
      .catch(() => {
        if (active) setError("Gagal memuat data workspace bisnis.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlocking(true);
    setError("");
    try {
      const res = await fetch("/api/user/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unlock", pin: unlockPin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Password/PIN salah.");
      } else {
        setWorkspaceLocked(false);
        setUnlockPin("");
        setBusinessDescription(data.businessDescription || "");
        setSopInstructions(data.sopInstructions || "");
        setPaymentGuide(data.paymentGuide || "");
      }
    } finally {
      setUnlocking(false);
    }
  };

  const handleLockNow = async () => {
    setError("");
    const res = await fetch("/api/user/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "lock" }),
    });
    const data = await res.json();
    if (res.ok) {
      setWorkspaceLocked(true);
      setNotice("Workspace berhasil dikunci dengan password.");
    } else {
      setError(data.error || "Gagal mengunci workspace.");
    }
  };

  const handleUploadDocs = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/user/workspace/documents", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah dokumen.");
      } else {
        setDocuments((prev) => [...(data.documents || []), ...prev]);
        setNotice(data.message || "Dokumen berhasil ditambahkan.");
      }
    } catch {
      setError("Terjadi kesalahan saat mengunggah dokumen.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    const res = await fetch(`/api/user/workspace/documents?id=${encodeURIComponent(docId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/user/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          businessDescription,
          sopInstructions,
          paymentGuide,
          brandTone,
          useSopStrict,
          enablePaymentGuidance,
          enableCatalogRecommend,
          enableHumanTakeover,
          workspacePin: newWorkspacePin || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan workspace.");
      } else {
        if (newWorkspacePin) setHasWorkspacePin(true);
        setNewWorkspacePin("");
        setNotice(data.message || "Workspace bisnis tersimpan.");
        onSaved?.();
        setTimeout(() => onClose(), 600);
      }
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-carbon/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ws-onboarding-title"
    >
      <div className="w-full max-w-3xl bg-paper-white border-2 border-carbon rounded-[28px] shadow-[6px_6px_0px_#000000] overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 bg-sky-wash border-b border-carbon flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-mint-pop border border-carbon flex items-center justify-center text-carbon shrink-0">
              <IconShield className="w-5 h-5" />
            </span>
            <div>
              <h2 id="ws-onboarding-title" className="font-headline-sm text-lg text-carbon">
                Workspace AI Terenkripsi &amp; Pengetahuan Bisnis
              </h2>
              <p className="text-xs text-on-primary-fixed/85">
                {contextHint === "wa"
                  ? "Data ini menjadi otak terisolasi asisten WhatsApp AI Anda."
                  : "Data ini menjadi acuan brand & gaya konten otomatis Instagram/Facebook Anda."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal workspace"
            className="w-9 h-9 rounded-xl border border-carbon bg-paper-white flex items-center justify-center text-carbon hover:bg-soft-mist shrink-0"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div className="p-3.5 rounded-2xl bg-mint-pop/20 border border-carbon flex items-start gap-3 text-xs text-carbon">
            <IconLock className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Isolasi &amp; Enkripsi AES-256 Aktif:</strong> Seluruh deskripsi bisnis,
              dokumen SOP, dan panduan pembayaran dienkripsi dan terkunci khusus di direktori
              workspace akun Anda. AI hanya membaca data milik Anda dan tidak dapat mengakses atau
              membocorkan data ke pengguna lain.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl border border-error bg-error-container text-on-error-container text-sm font-semibold"
            >
              {error}
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="p-3 rounded-xl border border-carbon bg-mint-pop/25 text-carbon text-sm font-semibold"
            >
              {notice}
            </div>
          )}

          {loading ? (
            <div className="py-10 text-center text-sm text-on-surface-variant">
              Memuat workspace terenkripsi...
            </div>
          ) : workspaceLocked ? (
            <form onSubmit={handleUnlock} className="space-y-4 py-4 max-w-md mx-auto text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-sunburst border border-carbon flex items-center justify-center text-carbon">
                <IconLock className="w-6 h-6" />
              </div>
              <h3 className="font-headline-sm text-lg text-carbon">
                Workspace Ini Dikunci dengan Password
              </h3>
              <p className="text-xs text-on-surface-variant">
                Masukkan password/PIN workspace yang Anda buat untuk melihat atau mengubah SOP &amp;
                instruksi AI bisnis Anda.
              </p>
              <input
                type="password"
                required
                value={unlockPin}
                onChange={(e) => setUnlockPin(e.target.value)}
                placeholder="Masukkan password/PIN workspace"
                className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low text-center text-[15px]"
              />
              <button
                type="submit"
                disabled={unlocking}
                className="min-h-[44px] w-full rounded-full bg-carbon text-paper-white font-bold text-sm hover:bg-primary transition-colors disabled:opacity-50"
              >
                {unlocking ? "Membuka Kunci..." : "Buka Workspace"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Nama Bisnis *</label>
                  <input
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Contoh: Kopi Nusantara"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Gaya Bahasa AI</label>
                  <select
                    value={brandTone}
                    onChange={(e) => setBrandTone(e.target.value)}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-sm"
                  >
                    <option value="RAMAH">Ramah &amp; Hangat (UMKM)</option>
                    <option value="FORMAL">Formal &amp; Profesional (Korporat/Klinik)</option>
                    <option value="SANTAI">Santai &amp; Kasual (Lifestyle/F&amp;B)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-carbon">
                  Deskripsi Bisnis, Produk &amp; Instruksi Bebas untuk AI *
                </label>
                <p className="text-[11px] text-on-surface-variant">
                  Tulis seperti briefing ke karyawan baru: produk apa yang dijual, rentang harga,
                  jam operasional, promo aktif, dan cara melayani pelanggan (bukan sekadar FAQ kaku).
                </p>
                <textarea
                  required
                  rows={4}
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Contoh: Kami adalah toko skincare lokal... Produk unggulan Serum Vit C Rp89.000. Jam buka 09:00 - 21:00 WIB. Pengiriman JNE & J&T setiap hari..."
                  className="px-3.5 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-sm"
                />
              </div>

              {/* Upload Dokumen SOP / Pengetahuan */}
              <div className="p-4 rounded-2xl border border-carbon/30 bg-surface-container-low space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-carbon flex items-center gap-1.5">
                      <IconFileText className="w-4 h-4 text-primary" />
                      <span>Upload Dokumen Bisnis &amp; SOP (PDF, DOC, DOCX, MD, TXT)</span>
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      Maksimal 10 MB per berkas. Tersimpan terisolasi khusus di workspace Anda.
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.md,.txt"
                    onChange={(e) => void handleUploadDocs(e.target.files)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[36px] px-4 py-1.5 rounded-full border border-carbon bg-paper-white text-xs font-bold text-carbon inline-flex items-center gap-1.5 hover:bg-soft-mist disabled:opacity-50"
                  >
                    <IconUpload className="w-3.5 h-3.5" />
                    <span>{uploading ? "Mengunggah..." : "Upload Dokumen"}</span>
                  </button>
                </div>

                {documents.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {documents.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-paper-white border border-carbon/15 text-xs"
                      >
                        <span className="font-semibold text-carbon truncate">
                          {doc.originalName}{" "}
                          <span className="text-on-surface-variant font-normal">
                            ({(doc.fileSize / 1024).toFixed(0)} KB)
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDeleteDoc(doc.id)}
                          className="text-error hover:underline inline-flex items-center gap-1 shrink-0 font-bold"
                        >
                          <IconTrash className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Checkboxes Perilaku AI */}
              <div className="p-4 rounded-2xl border border-carbon bg-sunburst/15 space-y-3">
                <p className="text-xs font-bold text-carbon uppercase tracking-wider">
                  Opsi Perilaku &amp; Fitur Khusus AI Agent
                </p>

                <label className="flex items-start gap-2.5 text-xs text-carbon cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useSopStrict}
                    onChange={(e) => setUseSopStrict(e.target.checked)}
                    className="w-4 h-4 accent-primary mt-0.5"
                  />
                  <span>
                    <strong>Terapkan Detail SOP Perusahaan</strong> — AI wajib mengikuti aturan SOP
                    dan dokumen yang Anda masukkan di bawah.
                  </span>
                </label>

                {useSopStrict && (
                  <textarea
                    rows={3}
                    value={sopInstructions}
                    onChange={(e) => setSopInstructions(e.target.value)}
                    placeholder="Tuliskan SOP layanan: misal sapaan wajib, syarat retur 3 hari dengan video unboxing, hal yang tidak boleh dijanjikan AI..."
                    className="w-full px-3.5 py-2 rounded-xl border border-carbon bg-paper-white text-xs"
                  />
                )}

                <label className="flex items-start gap-2.5 text-xs text-carbon cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enablePaymentGuidance}
                    onChange={(e) => setEnablePaymentGuidance(e.target.checked)}
                    className="w-4 h-4 accent-primary mt-0.5"
                  />
                  <span>
                    <strong>Fitur Khusus WA: Arahkan Pelanggan Sampai Pembayaran</strong> — Jika
                    dicentang, AI Agent aktif memandu closing, rekap pesanan, dan memberikan
                    instruksi pembayaran ke pelanggan.
                  </span>
                </label>

                {enablePaymentGuidance && (
                  <textarea
                    rows={2}
                    value={paymentGuide}
                    onChange={(e) => setPaymentGuide(e.target.value)}
                    placeholder="Contoh: Transfer BCA 1234567890 a.n. Toko Anda / QRIS resmi, lalu minta pelanggan kirim bukti transfer."
                    className="w-full px-3.5 py-2 rounded-xl border border-carbon bg-paper-white text-xs"
                  />
                )}

                <label className="flex items-start gap-2.5 text-xs text-carbon cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableCatalogRecommend}
                    onChange={(e) => setEnableCatalogRecommend(e.target.checked)}
                    className="w-4 h-4 accent-primary mt-0.5"
                  />
                  <span>
                    <strong>Rekomendasi Produk &amp; Upselling Otomatis</strong> — AI membantu
                    menyarankan produk yang cocok dengan kebutuhan pembeli.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-carbon cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableHumanTakeover}
                    onChange={(e) => setEnableHumanTakeover(e.target.checked)}
                    className="w-4 h-4 accent-primary mt-0.5"
                  />
                  <span>
                    <strong>Human Takeover Otomatis</strong> — Alihkan ke tim manusia jika ada
                    komplain berat atau permintaan di luar SOP.
                  </span>
                </label>
              </div>

              {/* Optional Workspace Password Lock */}
              <div className="p-4 rounded-2xl border border-carbon/25 bg-surface-container-low flex flex-col sm:flex-row sm:items-end gap-3">
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-xs font-bold text-carbon">
                    Password / PIN Kunci Workspace (Opsional)
                  </label>
                  <p className="text-[11px] text-on-surface-variant">
                    {hasWorkspacePin
                      ? "Password workspace sudah aktif. Isi di sini jika ingin menggantinya."
                      : "Tambahkan password tambahan agar data SOP & AI Anda tidak bisa dibuka tanpa PIN."}
                  </p>
                  <input
                    type="password"
                    value={newWorkspacePin}
                    onChange={(e) => setNewWorkspacePin(e.target.value)}
                    placeholder="Minimal 4 karakter (opsional)"
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-carbon bg-paper-white text-sm mt-1"
                  />
                </div>
                {hasWorkspacePin && (
                  <button
                    type="button"
                    onClick={() => void handleLockNow()}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist inline-flex items-center gap-1.5 shrink-0"
                  >
                    <IconLock className="w-3.5 h-3.5" />
                    <span>Kunci Sekarang</span>
                  </button>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-5 py-2 rounded-full border border-carbon bg-paper-white text-carbon font-bold text-sm"
                >
                  Nanti Saja
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2 rounded-full bg-carbon text-paper-white font-bold text-sm hover:bg-primary transition-colors disabled:opacity-50"
                >
                  <IconCheckCircle className="w-4 h-4" />
                  <span>{saving ? "Mengenkripsi & Menyimpan..." : "Simpan & Aktifkan Workspace"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
