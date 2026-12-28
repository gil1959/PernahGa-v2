"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import BusinessOnboardingModal from "@/components/BusinessOnboardingModal";
import {
  calculatePostCreditCost,
  calculateScheduleRunway,
  type CaptionLengthTier,
  type ImageQualityTier,
  type ScheduleMode,
} from "@/lib/social-credits";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCalendar,
  IconCamera,
  IconCheckCircle,
  IconLock,
  IconPause,
  IconPlay,
  IconSliders,
  IconTrash,
  IconZap,
} from "@/components/Icons";

type SocialAccountRow = {
  id: string;
  platform: string;
  pageName: string | null;
  instagramUsername: string | null;
  profilePictureUrl: string | null;
  status: string;
};

type ContentPlanRow = {
  id: string;
  title: string;
  contentType: string;
  topicPrompt: string;
  photoCount: number;
  imageQuality: string;
  captionLength: string;
  scheduleMode: string;
  postsPerDay: number;
  intervalDays: number;
  weeklyDaysJson: string | null;
  creditsPerPost: number;
  status: string;
  referenceImagePath: string | null;
};

type IgState = {
  unlocked: boolean;
  businessId: string;
  businessName: string;
  plan: string;
  onboardingCompleted: boolean;
  igCredits: number;
  igCreditsMax: number;
  metaReady: boolean;
  hermesReady: boolean;
  hermesImageModel: string;
  socialAccounts: SocialAccountRow[];
  plans: ContentPlanRow[];
};

const WEEK_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

export default function UserIgContentPage() {
  const refInputRef = useRef<HTMLInputElement | null>(null);
  const [state, setState] = useState<IgState | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  // Campaign Builder Form
  const [title, setTitle] = useState("");
  const [socialAccountId, setSocialAccountId] = useState("");
  const [topicPrompt, setTopicPrompt] = useState("");
  const [photoCount, setPhotoCount] = useState(1);
  const [imageQuality, setImageQuality] = useState<ImageQualityTier>("STANDARD");
  const [captionLength, setCaptionLength] = useState<CaptionLengthTier>("MEDIUM");
  const [captionExample, setCaptionExample] = useState("");
  const [styleReference, setStyleReference] = useState("");
  const [refFile, setRefFile] = useState<File | null>(null);
  const [refPreview, setRefPreview] = useState<string | null>(null);

  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>("DAILY");
  const [postsPerDay, setPostsPerDay] = useState(1);
  const [intervalDays, setIntervalDays] = useState(1);
  const [weeklyDays, setWeeklyDays] = useState<string[]>(["Senin", "Kamis"]);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formNotice, setFormNotice] = useState("");
  const [previewResult, setPreviewResult] = useState<{
    planId: string;
    caption: string;
    imagePrompts: string[];
    mode: string;
  } | null>(null);

  const loadState = useCallback(async () => {
    try {
      const res = await fetch("/api/user/ig-content", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const data = await res.json();
      if (res.ok) setState(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/user/ig-content", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = "/login";
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!active || !data) return;
        setState(data);
        if (data.socialAccounts?.[0]?.id) {
          setSocialAccountId(data.socialAccounts[0].id);
        }
        if (data.unlocked && !data.onboardingCompleted) {
          setOnboardingOpen(true);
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

  useEffect(() => {
    return () => {
      if (refPreview) URL.revokeObjectURL(refPreview);
    };
  }, [refPreview]);

  const handleSelectRef = (file: File | null) => {
    if (refPreview) URL.revokeObjectURL(refPreview);
    if (!file) {
      setRefFile(null);
      setRefPreview(null);
      if (refInputRef.current) refInputRef.current.value = "";
      return;
    }
    setRefFile(file);
    setRefPreview(URL.createObjectURL(file));
  };

  const toggleWeekDay = (day: string) => {
    setWeeklyDays((prev) => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return [...prev, day];
    });
  };

  const cost = calculatePostCreditCost({ photoCount, imageQuality, captionLength });
  const runway = calculateScheduleRunway({
    availableCredits: state?.igCredits ?? 0,
    creditsPerPost: cost.creditsPerPost,
    scheduleMode,
    postsPerDay,
    intervalDays,
    weeklyDaysCount: weeklyDays.length,
  });

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormNotice("");
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", title || `Konten ${photoCount > 1 ? `Carousel ${photoCount} Foto` : "Foto"}`);
      if (socialAccountId) fd.append("socialAccountId", socialAccountId);
      fd.append("contentType", "PHOTO");
      fd.append("topicPrompt", topicPrompt);
      fd.append("photoCount", String(photoCount));
      fd.append("imageQuality", imageQuality);
      fd.append("captionLength", captionLength);
      fd.append("captionExample", captionExample);
      fd.append("styleReference", styleReference);
      fd.append("scheduleMode", scheduleMode);
      fd.append("postsPerDay", String(postsPerDay));
      fd.append("intervalDays", String(intervalDays));
      fd.append("weeklyDays", JSON.stringify(weeklyDays));
      if (refFile) fd.append("referenceImage", refFile);

      const res = await fetch("/api/user/ig-content", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Gagal menyimpan jadwal konten.");
      } else {
        setFormNotice(data.message || "Jadwal konten berhasil disimpan.");
        setTitle("");
        setTopicPrompt("");
        setCaptionExample("");
        setStyleReference("");
        handleSelectRef(null);
        await loadState();
      }
    } catch {
      setFormError("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePlanStatus = async (plan: ContentPlanRow) => {
    const nextStatus = plan.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    const res = await fetch(`/api/user/ig-content/${plan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) await loadState();
  };

  const handlePreviewPlan = async (plan: ContentPlanRow) => {
    const res = await fetch(`/api/user/ig-content/${plan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "preview_generate" }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.preview) {
      setPreviewResult({
        planId: plan.id,
        caption: data.preview.caption,
        imagePrompts: data.preview.imagePrompts || [],
        mode: data.preview.mode,
      });
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!window.confirm("Hapus jadwal konten ini?")) return;
    const res = await fetch(`/api/user/ig-content/${id}`, { method: "DELETE" });
    if (res.ok) await loadState();
  };

  if (loading) {
    return (
      <main className="p-6 lg:p-8 max-w-6xl mx-auto">
        <div className="h-64 rounded-2xl bg-paper-white border border-carbon/15 animate-pulse" />
      </main>
    );
  }

  if (!state?.unlocked) {
    return (
      <main className="p-6 lg:p-8 max-w-3xl mx-auto">
        <Link
          href="/dashboard/user"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-4"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Ringkasan Bisnis
        </Link>
        <div className="bg-paper-white border border-carbon rounded-2xl p-8 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-lavender border border-carbon flex items-center justify-center text-carbon">
              <IconLock className="w-5 h-5" />
            </span>
            <span className="px-3 py-1 rounded-full bg-soft-mist border border-carbon/30 text-xs font-bold text-carbon">
              Fitur Terkunci
            </span>
          </div>
          <h1 className="font-headline-md text-2xl text-carbon">
            Konten Instagram &amp; Facebook AI Belum Aktif pada Paket Anda
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Aktifkan paket yang mencakup <strong>Konten Instagram</strong> untuk menghubungkan akun
            Instagram &amp; Facebook Anda, membuat jadwal foto/carousel otomatis, serta kalkulasi
            kredit cerdas berbasis AI.
          </p>
          <Link
            href="/#harga"
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-carbon text-paper-white font-bold text-sm hover:bg-primary transition-colors"
          >
            <span>Lihat Paket Layanan</span>
            <IconArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    );
  }

  const creditPct =
    state.igCreditsMax > 0
      ? Math.min(100, Math.round((state.igCredits / state.igCreditsMax) * 100))
      : 0;

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <BusinessOnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onSaved={() => void loadState()}
        contextHint="ig"
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-carbon/15 pb-5">
        <div>
          <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
            Konten Instagram &amp; Facebook AI
          </h1>
          <p className="font-body-sm text-sm text-on-surface-variant mt-1">
            Hubungkan akun IG/FB, atur gaya foto &amp; carousel, jadwalkan posting otomatis, dan
            pantau estimasi kecukupan kredit Anda secara real-time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnboardingOpen(true)}
          className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-full border border-carbon bg-sunburst/55 text-carbon font-label-md text-xs font-bold hover:bg-sunburst transition-colors self-start sm:self-auto"
        >
          <IconSliders className="w-4 h-4" />
          <span>Data Bisnis &amp; SOP Brand</span>
        </button>
      </div>

      {/* Top Row: Connected Accounts + Credit Balance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-paper-white border border-carbon/20 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline-sm text-base text-carbon">
                Koneksi Akun Instagram &amp; Facebook Page
              </h2>
              <p className="text-xs text-on-surface-variant">
                Login aman melalui Meta resmi untuk mengizinkan publikasi terjadwal.
              </p>
            </div>
            <a
              href="/api/auth/meta"
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-carbon text-paper-white text-xs font-bold hover:bg-primary transition-colors"
            >
              <IconCamera className="w-4 h-4" />
              <span>Hubungkan Instagram / FB</span>
            </a>
          </div>

          {state.socialAccounts.length === 0 ? (
            <div className="p-4 rounded-xl bg-surface-container-low border border-dashed border-carbon/25 text-xs text-on-surface-variant">
              Belum ada akun Instagram atau Facebook Page yang terhubung.{" "}
              {state.metaReady
                ? "Klik tombol Hubungkan Instagram / FB di atas untuk memulai."
                : "Integrasi Meta sedang menunggu konfigurasi App Secret oleh Admin."}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.socialAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-3 rounded-xl border border-carbon/20 bg-surface-container-low flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full border border-carbon bg-sky-wash overflow-hidden flex items-center justify-center shrink-0">
                    {acc.profilePictureUrl ? (
                      <img
                        src={acc.profilePictureUrl}
                        alt={acc.instagramUsername || acc.pageName || "Akun"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <IconCamera className="w-4 h-4 text-carbon" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-carbon truncate">
                      {acc.platform === "INSTAGRAM"
                        ? `@${acc.instagramUsername || "instagram"}`
                        : acc.pageName || "Facebook Page"}
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      {acc.platform === "INSTAGRAM" ? "Instagram Business" : "Facebook Page"} ·{" "}
                      <span className="font-bold text-primary">{acc.status}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-paper-white border border-carbon/20 rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Sisa Kredit Konten &amp; Foto AI
            </span>
            <IconZap className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-carbon tabular-nums">
              {state.igCredits.toLocaleString("id-ID")}{" "}
              <span className="text-xs font-semibold text-on-surface-variant">
                / {state.igCreditsMax.toLocaleString("id-ID")} kredit
              </span>
            </p>
            <div className="h-2.5 mt-2 rounded-full bg-soft-mist overflow-hidden border border-carbon/15">
              <div className="h-full bg-lavender" style={{ width: `${creditPct}%` }} />
            </div>
          </div>
          <p className="text-xs text-on-surface-variant">
            Engine Hermes:{" "}
            <strong className="text-carbon">
              {state.hermesReady ? `Aktif (${state.hermesImageModel})` : "Siap Konek (Menunggu Token AI)"}
            </strong>
          </p>
        </div>
      </div>

      {/* Main Builder + Live Credit Estimator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreatePlan}
          className="lg:col-span-7 bg-paper-white border border-carbon/20 rounded-2xl p-6 space-y-5"
        >
          <div className="border-b border-carbon/15 pb-3">
            <h2 className="font-headline-sm text-lg text-carbon">
              Buat Rencana &amp; Jadwal Konten Otomatis
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Tentukan format foto/carousel, contoh caption, referensi visual, dan jeda posting.
            </p>
          </div>

          {/* Content Type Toggle: Foto vs Video (Coming Soon) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border-2 border-carbon bg-mint-pop/30 text-carbon flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-2">
                <IconCamera className="w-4 h-4" />
                <span>Foto / Carousel</span>
              </span>
              <IconCheckCircle className="w-4 h-4" />
            </div>
            <div
              aria-disabled="true"
              className="p-3.5 rounded-xl border border-dashed border-carbon/25 bg-surface-container-low text-on-surface-variant flex items-center justify-between cursor-not-allowed select-none"
            >
              <span className="text-xs font-bold flex items-center gap-2">
                <IconLock className="w-4 h-4" />
                <span>Video / Reels</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-soft-mist border border-carbon/20 text-[10px] font-bold">
                Coming Soon
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-carbon">Nama Kampanye / Jadwal</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Promo Mingguan Produk Utama"
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-carbon">Target Akun IG / FB</label>
              <select
                value={socialAccountId}
                onChange={(e) => setSocialAccountId(e.target.value)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
              >
                <option value="">Semua Akun Terhubung</option>
                {state.socialAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.platform === "INSTAGRAM"
                      ? `IG @${acc.instagramUsername}`
                      : `FB ${acc.pageName}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-carbon">
              Deskripsi Postingan &amp; Ide Konten *
            </label>
            <textarea
              required
              rows={3}
              value={topicPrompt}
              onChange={(e) => setTopicPrompt(e.target.value)}
              placeholder="Jelaskan produk/edukasi/promo yang ingin diposting, angle visual yang diinginkan, serta CTA..."
              className="px-3.5 py-2.5 rounded-xl border border-carbon bg-surface-container-low text-sm"
            />
          </div>

          {/* Photo Count, Quality, Caption Length */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-carbon">
                Jumlah Foto (1–10 Carousel)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={photoCount}
                onChange={(e) => setPhotoCount(Math.min(10, Math.max(1, Number(e.target.value) || 1)))}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm font-bold"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-carbon">Mode Visual Foto</label>
              <select
                value={imageQuality}
                onChange={(e) => setImageQuality(e.target.value as ImageQualityTier)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-carbon bg-surface-container-low text-xs font-bold"
              >
                <option value="STANDARD">Foto Standar (1 kredit/foto)</option>
                <option value="HD_POSTER">Poster Promo Berteks (2 kredit/foto)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-carbon">Panjang Caption</label>
              <select
                value={captionLength}
                onChange={(e) => setCaptionLength(e.target.value as CaptionLengthTier)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-carbon bg-surface-container-low text-xs font-bold"
              >
                <option value="SHORT">Singkat (+0 kredit)</option>
                <option value="MEDIUM">Sedang (+1 kredit)</option>
                <option value="LONG">Panjang Storytelling (+2 kredit)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-carbon">
                Contoh Caption Referensi (Opsional)
              </label>
              <textarea
                rows={3}
                value={captionExample}
                onChange={(e) => setCaptionExample(e.target.value)}
                placeholder="Tempel contoh caption favorit Anda agar AI meniru gaya tulisnya..."
                className="px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-xs"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-carbon">
                Referensi Gaya Foto &amp; Warna (Opsional)
              </label>
              <textarea
                rows={3}
                value={styleReference}
                onChange={(e) => setStyleReference(e.target.value)}
                placeholder="Misal: Foto studio minimalis warna pastel krem, pencahayaan hangat..."
                className="px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-xs"
              />
            </div>
          </div>

          {/* Optional Reference Image Upload with live preview */}
          <div className="p-3.5 rounded-xl border border-carbon/25 bg-surface-container-low space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-carbon">
                Unggah Foto Referensi Gaya / Produk (Opsional)
              </span>
              <input
                ref={refInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={(e) => handleSelectRef(e.target.files?.[0] || null)}
                className="hidden"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => refInputRef.current?.click()}
                  className="px-3 py-1 rounded-full border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist"
                >
                  {refPreview ? "Ganti Foto" : "Pilih Foto"}
                </button>
                {refPreview && (
                  <button
                    type="button"
                    onClick={() => handleSelectRef(null)}
                    className="px-3 py-1 rounded-full border border-error bg-error-container text-on-error-container text-xs font-bold"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
            {refPreview && (
              <img
                src={refPreview}
                alt="Referensi visual"
                className="w-28 h-28 rounded-xl border border-carbon object-cover"
              />
            )}
          </div>

          {/* Schedule Config */}
          <div className="p-4 rounded-2xl border border-carbon bg-sky-wash/35 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-carbon uppercase tracking-wider">
              <IconCalendar className="w-4 h-4 text-primary" />
              <span>Pengaturan Jadwal &amp; Jeda Posting</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setScheduleMode("DAILY")}
                className={`min-h-[36px] px-4 py-1.5 rounded-full border border-carbon text-xs font-bold ${
                  scheduleMode === "DAILY"
                    ? "bg-carbon text-paper-white"
                    : "bg-paper-white text-carbon"
                }`}
              >
                Harian / Jeda Per Hari
              </button>
              <button
                type="button"
                onClick={() => setScheduleMode("WEEKLY")}
                className={`min-h-[36px] px-4 py-1.5 rounded-full border border-carbon text-xs font-bold ${
                  scheduleMode === "WEEKLY"
                    ? "bg-carbon text-paper-white"
                    : "bg-paper-white text-carbon"
                }`}
              >
                Mingguan (Pilih Hari)
              </button>
            </div>

            {scheduleMode === "DAILY" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-carbon">Jumlah Post per Hari Aktif</label>
                  <select
                    value={postsPerDay}
                    onChange={(e) => setPostsPerDay(Number(e.target.value))}
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-carbon bg-paper-white text-sm font-bold"
                  >
                    <option value={1}>1 Post / hari</option>
                    <option value={2}>2 Post / hari</option>
                    <option value={3}>3 Post / hari</option>
                    <option value={4}>4 Post / hari</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-carbon">Jeda Antar Hari Posting</label>
                  <select
                    value={intervalDays}
                    onChange={(e) => setIntervalDays(Number(e.target.value))}
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-carbon bg-paper-white text-sm font-bold"
                  >
                    <option value={1}>Setiap hari (tanpa jeda)</option>
                    <option value={2}>Jeda 1 hari (tiap 2 hari sekali)</option>
                    <option value={3}>Jeda 2 hari (tiap 3 hari sekali)</option>
                    <option value={7}>Tiap 7 hari (1x seminggu)</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {WEEK_DAYS.map((day) => {
                    const active = weeklyDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleWeekDay(day)}
                        className={`px-3 py-1.5 rounded-full border border-carbon text-xs font-bold ${
                          active ? "bg-mint-pop text-carbon" : "bg-paper-white text-on-surface-variant"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs font-bold text-carbon">Post di tiap hari terpilih:</label>
                  <select
                    value={postsPerDay}
                    onChange={(e) => setPostsPerDay(Number(e.target.value))}
                    className="min-h-[38px] px-3 py-1 rounded-xl border border-carbon bg-paper-white text-xs font-bold"
                  >
                    <option value={1}>1 Post</option>
                    <option value={2}>2 Post</option>
                    <option value={3}>3 Post</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {formError && (
            <div className="p-3 rounded-xl border border-error bg-error-container text-on-error-container text-xs font-semibold">
              {formError}
            </div>
          )}
          {formNotice && (
            <div className="p-3 rounded-xl border border-carbon bg-mint-pop/25 text-carbon text-xs font-semibold">
              {formNotice}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[46px] w-full rounded-full bg-carbon text-paper-white font-bold text-sm hover:bg-primary transition-colors disabled:opacity-50"
          >
            {submitting ? "Menyimpan Jadwal..." : "Simpan Jadwal Konten Otomatis"}
          </button>
        </form>

        {/* Right Column: Live Credit & Runway Calculator + Saved Plans */}
        <div className="lg:col-span-5 space-y-5">
          <aside className="bg-sunburst/25 border-2 border-carbon rounded-2xl p-6 space-y-4">
            <h2 className="font-headline-sm text-lg text-carbon">
              Kalkulator Kredit &amp; Estimasi Hari
            </h2>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">
                  Biaya Foto ({photoCount} × {imageQuality === "HD_POSTER" ? 2 : 1} kredit)
                </span>
                <strong className="text-carbon">{cost.photoCredits} kredit</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Tambahan Panjang Caption</span>
                <strong className="text-carbon">+{cost.captionCredits} kredit</strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-carbon/20 text-sm">
                <span className="font-bold text-carbon">Total Biaya per 1 Post</span>
                <strong className="text-carbon">{cost.creditsPerPost} kredit</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Kredit per Hari Aktif ({postsPerDay} post)</span>
                <strong className="text-carbon">{runway.creditsPerActiveDay} kredit</strong>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-paper-white border border-carbon space-y-1.5">
              <p className="text-xs font-bold text-on-surface-variant uppercase">
                Kecukupan Kredit Anda ({state.igCredits} Kredit)
              </p>
              <p className="text-2xl font-extrabold text-carbon tabular-nums">
                {runway.totalPostsPossible} Postingan
              </p>
              <p className="text-xs font-bold text-primary">
                {runway.estimatedDays > 0
                  ? `Cukup sampai hari ke-${runway.estimatedDays} (~${runway.estimatedWeeks} minggu)`
                  : "Kredit saat ini belum cukup untuk 1 siklus penuh"}
              </p>
              <p className="text-[11px] text-on-surface-variant">
                Sisa kredit setelah siklus habis: {runway.remainingCreditsAfterRun} kredit.
              </p>
            </div>
          </aside>

          {/* Saved Content Plans */}
          <section className="bg-paper-white border border-carbon/20 rounded-2xl p-5 space-y-3">
            <h3 className="font-headline-sm text-base text-carbon">
              Jadwal Konten Anda ({state.plans.length})
            </h3>

            {state.plans.length === 0 ? (
              <p className="text-xs text-on-surface-variant">
                Belum ada jadwal konten tersimpan. Buat jadwal pertama Anda di sebelah kiri.
              </p>
            ) : (
              <div className="space-y-3">
                {state.plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 rounded-xl border border-carbon/20 bg-surface-container-low space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-carbon">{plan.title}</p>
                        <p className="text-[11px] text-on-surface-variant">
                          {plan.photoCount} foto · {plan.creditsPerPost} kredit/post ·{" "}
                          {plan.scheduleMode === "WEEKLY"
                            ? "Mingguan"
                            : `${plan.postsPerDay} post / tiap ${plan.intervalDays} hari`}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full border border-carbon text-[10px] font-bold ${
                          plan.status === "ACTIVE" ? "bg-mint-pop" : "bg-sunburst/60"
                        }`}
                      >
                        {plan.status === "ACTIVE" ? "Aktif" : "Dijeda"}
                      </span>
                    </div>

                    <p className="text-xs text-on-surface-variant line-clamp-2">
                      {plan.topicPrompt}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleTogglePlanStatus(plan)}
                        className="px-3 py-1 rounded-full border border-carbon bg-paper-white text-[11px] font-bold text-carbon inline-flex items-center gap-1 hover:bg-soft-mist"
                      >
                        {plan.status === "ACTIVE" ? (
                          <>
                            <IconPause className="w-3 h-3" />
                            <span>Jeda</span>
                          </>
                        ) : (
                          <>
                            <IconPlay className="w-3 h-3" />
                            <span>Lanjutkan</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handlePreviewPlan(plan)}
                        className="px-3 py-1 rounded-full border border-carbon bg-sky-wash text-[11px] font-bold text-carbon hover:bg-mint-pop"
                      >
                        Preview Hermes AI
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeletePlan(plan.id)}
                        className="px-2.5 py-1 rounded-full border border-error/40 bg-error-container text-on-error-container text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <IconTrash className="w-3 h-3" />
                        <span>Hapus</span>
                      </button>
                    </div>

                    {previewResult && previewResult.planId === plan.id && (
                      <div className="mt-2 p-3 rounded-xl bg-paper-white border border-carbon/25 text-xs space-y-2">
                        <p className="font-bold text-primary">
                          Hasil Preview ({previewResult.mode === "LIVE_HERMES" ? "Hermes Live" : "Mode Siap Konek"}):
                        </p>
                        <p className="whitespace-pre-wrap text-carbon">{previewResult.caption}</p>
                        {previewResult.imagePrompts.length > 0 && (
                          <ul className="list-disc pl-4 text-[11px] text-on-surface-variant">
                            {previewResult.imagePrompts.map((p, i) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
