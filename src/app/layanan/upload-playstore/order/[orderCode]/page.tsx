"use client";

import { Suspense, use, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RecaptchaWidget from "@/components/RecaptchaWidget";
import { formatRupiah } from "@/lib/sanitize";
import {
  IconArrowLeft,
  IconArrowUpRight,
  IconCamera,
  IconCheckCircle,
  IconClock,
  IconLock,
  IconMessageSquare,
  IconShield,
  IconSmartphone,
  IconTrash,
  IconUpload,
} from "@/components/Icons";

type OrderDetailResponse = {
  order: {
    orderCode: string;
    accessToken?: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    packageName: string;
    amount: number;
    paymentStatus: "PENDING" | "PAID" | "EXPIRED" | "FAILED" | "CANCELLED";
    paidAt: string | null;
  };
  packageConfig: {
    name: string;
    includesIcon: boolean;
    includesFeatureGraphic: boolean;
    includesScreenshots: boolean;
    includesPrivacyPolicy: boolean;
    includesStoreListing: boolean;
  };
  canEdit: boolean;
  statusLabel: string;
  submission: {
    id: string;
    appName: string;
    packageIdName: string | null;
    shortDescription: string;
    fullDescription: string;
    appCategory: string;
    supportEmail: string;
    supportWebsite: string | null;
    targetAudience?: string | null;
    privacyPolicyUrl: string | null;
    designBrief: string | null;
    aabOriginalName: string;
    aabFileSize: number;
    status: string;
    adminNotes: string | null;
    playStoreUrl: string | null;
  } | null;
  whatsappUrl: string;
};

type ScreenshotPreviewItem = {
  id: string;
  file: File;
  url: string;
};

const APP_CATEGORIES = [
  "Bisnis",
  "Belanja & Toko Online",
  "Makanan & Minuman",
  "Pendidikan",
  "Kesehatan & Kebugaran",
  "Keuangan",
  "Produktivitas",
  "Gaya Hidup",
  "Sosial & Komunitas",
  "Alat & Utilitas",
  "Perjalanan & Lokal",
  "Hiburan",
];

function PlayStoreOrderSubmissionContent({ orderCode }: { orderCode: string }) {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const iconInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const shotsInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<OrderDetailResponse | null>(null);
  const [loadError, setLoadError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [appName, setAppName] = useState("");
  const [packageIdName, setPackageIdName] = useState("");
  const [appCategory, setAppCategory] = useState("Bisnis");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportWebsite, setSupportWebsite] = useState("");
  const [targetAudience, setTargetAudience] = useState("Umum (Semua Usia)");
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState("");
  const [designBrief, setDesignBrief] = useState("");

  const [aabFile, setAabFile] = useState<File | null>(null);

  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string | null>(null);

  const [featureGraphicFile, setFeatureGraphicFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  const [screenshotItems, setScreenshotItems] = useState<ScreenshotPreviewItem[]>([]);

  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    return () => {
      if (iconPreview) URL.revokeObjectURL(iconPreview);
    };
  }, [iconPreview]);

  useEffect(() => {
    return () => {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    };
  }, [bannerPreview]);

  const shotsRef = useRef<ScreenshotPreviewItem[]>([]);
  useEffect(() => {
    shotsRef.current = screenshotItems;
  }, [screenshotItems]);

  useEffect(() => {
    return () => {
      shotsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, []);

  const applyOrderResponse = useCallback((json: OrderDetailResponse) => {
    setData(json);
    setSupportEmail((prev) => prev || json.order?.customerEmail || "");
    if (json.submission) {
      setAppName(json.submission.appName || "");
      setPackageIdName(json.submission.packageIdName || "");
      setAppCategory(json.submission.appCategory || "Bisnis");
      setShortDescription(json.submission.shortDescription || "");
      setFullDescription(json.submission.fullDescription || "");
      setSupportEmail(json.submission.supportEmail || "");
      setSupportWebsite(json.submission.supportWebsite || "");
      setTargetAudience(json.submission.targetAudience || "Umum (Semua Usia)");
      setPrivacyPolicyUrl(json.submission.privacyPolicyUrl || "");
      setDesignBrief(json.submission.designBrief || "");
    }
  }, []);

  const fetchOrder = useCallback(async () => {
    setLoadError("");
    try {
      const res = await fetch(
        `/api/playstore/submissions/${encodeURIComponent(orderCode)}?token=${encodeURIComponent(
          token
        )}`,
        { cache: "no-store" }
      );
      const json = await res.json();
      if (!res.ok) {
        setLoadError(json.error || "Pesanan tidak ditemukan atau tautan akses tidak valid.");
        setData(null);
      } else {
        applyOrderResponse(json);
      }
    } catch {
      setLoadError("Gagal menghubungi server. Silakan muat ulang halaman.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orderCode, token, applyOrderResponse]);

  useEffect(() => {
    let active = true;
    fetch(
      `/api/playstore/submissions/${encodeURIComponent(orderCode)}?token=${encodeURIComponent(
        token
      )}`,
      { cache: "no-store" }
    )
      .then(async (res) => ({ ok: res.ok, json: await res.json() }))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) {
          setLoadError(json.error || "Pesanan tidak ditemukan atau tautan akses tidak valid.");
          setData(null);
        } else {
          applyOrderResponse(json);
        }
      })
      .catch(() => {
        if (active) setLoadError("Gagal menghubungi server. Silakan muat ulang halaman.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderCode, token, applyOrderResponse]);

  const handleSelectIcon = (file: File | null) => {
    if (iconPreview) URL.revokeObjectURL(iconPreview);
    if (!file) {
      setIconFile(null);
      setIconPreview(null);
      if (iconInputRef.current) iconInputRef.current.value = "";
      return;
    }
    setIconFile(file);
    setIconPreview(URL.createObjectURL(file));
  };

  const handleSelectBanner = (file: File | null) => {
    if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    if (!file) {
      setFeatureGraphicFile(null);
      setBannerPreview(null);
      if (bannerInputRef.current) bannerInputRef.current.value = "";
      return;
    }
    setFeatureGraphicFile(file);
    setBannerPreview(URL.createObjectURL(file));
  };

  const handleAddScreenshots = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const incoming = Array.from(files);
    setScreenshotItems((prev) => {
      const remainingSlots = Math.max(0, 8 - prev.length);
      const toAdd = incoming.slice(0, remainingSlots).map((file, i) => ({
        id: `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`,
        file,
        url: URL.createObjectURL(file),
      }));
      return [...prev, ...toAdd];
    });
    if (shotsInputRef.current) shotsInputRef.current.value = "";
  };

  const handleRemoveScreenshot = (id: string) => {
    setScreenshotItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setFormError("");

    if (!data.submission && !aabFile) {
      setFormError("File Android App Bundle (.aab) wajib diunggah.");
      return;
    }
    if (!data.packageConfig.includesIcon && !data.submission && !iconFile) {
      setFormError("Icon aplikasi wajib diunggah untuk paket ini.");
      return;
    }
    if (!data.packageConfig.includesFeatureGraphic && !data.submission && !featureGraphicFile) {
      setFormError("Banner Feature Graphic wajib diunggah untuk paket ini.");
      return;
    }
    if (!data.packageConfig.includesScreenshots && !data.submission && screenshotItems.length < 2) {
      setFormError("Unggah minimal 2 gambar screenshot aplikasi.");
      return;
    }

    setSubmitting(true);

    try {
      const fd = new FormData();
      fd.append("token", token);
      fd.append("recaptchaToken", recaptchaToken);
      fd.append("appName", appName);
      fd.append("packageIdName", packageIdName);
      fd.append("appCategory", appCategory);
      fd.append("shortDescription", shortDescription);
      fd.append("fullDescription", fullDescription);
      fd.append("supportEmail", supportEmail);
      fd.append("supportWebsite", supportWebsite);
      fd.append("targetAudience", targetAudience);
      fd.append("privacyPolicyUrl", privacyPolicyUrl);
      fd.append("designBrief", designBrief);

      if (aabFile) fd.append("aabFile", aabFile);
      if (iconFile) fd.append("iconFile", iconFile);
      if (featureGraphicFile) fd.append("featureGraphicFile", featureGraphicFile);
      for (const item of screenshotItems) {
        fd.append("screenshotFiles", item.file);
      }

      const res = await fetch(
        `/api/playstore/submissions/${encodeURIComponent(orderCode)}`,
        {
          method: "POST",
          body: fd,
        }
      );

      if (res.status === 413) {
        setFormError(
          "Total ukuran berkas terlalu besar untuk server. Pastikan file AAB di bawah 150 MB dan gambar di bawah 5 MB per berkas."
        );
        setCaptchaReset((n) => n + 1);
        return;
      }

      const rawText = await res.text();
      let json: Record<string, unknown> = {};
      try {
        json = rawText ? JSON.parse(rawText) : {};
      } catch {
        setFormError(
          `Server mengembalikan respons tidak terduga (kode ${res.status}). Silakan coba kembali.`
        );
        setCaptchaReset((n) => n + 1);
        return;
      }

      if (!res.ok) {
        setFormError(
          typeof json.error === "string"
            ? json.error
            : "Gagal mengunggah data dan aset aplikasi."
        );
        setCaptchaReset((n) => n + 1);
      } else {
        try {
          localStorage.setItem("role", "USER");
        } catch {
          // ignore storage restriction
        }
        const waUrl =
          typeof json.whatsappUrl === "string" ? json.whatsappUrl : data.whatsappUrl;
        const redirectUrl =
          typeof json.dashboardRedirectUrl === "string"
            ? json.dashboardRedirectUrl
            : `/dashboard/user/playstore-uploads?submitted=${encodeURIComponent(
                orderCode
              )}&token=${encodeURIComponent(token)}`;

        if (waUrl) {
          window.open(waUrl, "_blank", "noopener,noreferrer");
        }
        window.location.href = redirectUrl;
      }
    } catch {
      setFormError(
        "Koneksi terputus saat mengunggah berkas. Periksa stabilitas internet Anda lalu coba kembali."
      );
      setCaptchaReset((n) => n + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="w-full pt-[72px] bg-background min-h-screen pb-space-2xl">
        <section className="w-full bg-paper-white border-b border-carbon px-margin-sm lg:px-margin py-space-xl">
          <div className="max-w-4xl mx-auto">
            <Link
              href="/dashboard/user/playstore-uploads"
              className="inline-flex items-center gap-1.5 font-label-sm text-xs text-primary hover:underline mb-4"
            >
              <IconArrowLeft className="w-3.5 h-3.5" />
              <span>Pantau Status di Dashboard Upload Aplikasi</span>
            </Link>
            <h1 className="font-headline-lg text-headline-lg-mobile md:text-[46px] md:leading-[1.06] text-carbon uppercase tracking-tight mb-2">
              Formulir Berkas &amp; Aset Aplikasi Play Store
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-[64ch]">
              Kolom unggahan di bawah otomatis menyesuaikan cakupan paket yang Anda beli. Lengkapi
              data aplikasi dan berkas AAB agar tim publikasi segera memproses rilis Anda.
            </p>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-margin-sm lg:px-margin pt-space-xl">
          {loading ? (
            <div className="bg-paper-white border border-carbon rounded-2xl p-8 text-center text-sm text-on-surface-variant">
              Memuat rincian pesanan Anda...
            </div>
          ) : loadError || !data ? (
            <div className="bg-paper-white border border-error rounded-2xl p-8 space-y-4">
              <p className="font-headline-sm text-carbon">Pesanan Tidak Dapat Diakses</p>
              <p className="text-sm text-on-error-container">{loadError}</p>
              <Link
                href="/layanan/upload-playstore"
                className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-sm"
              >
                Kembali ke Daftar Paket
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Order Summary Card */}
              <div className="bg-paper-white border border-carbon rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                    Kode Pesanan {data.order.orderCode}
                  </p>
                  <h2 className="font-headline-md text-headline-md text-carbon mt-0.5">
                    {data.order.packageName}
                  </h2>
                  <p className="font-body-sm text-sm text-on-surface-variant mt-1">
                    {data.order.customerName} · {data.order.customerEmail} ·{" "}
                    <strong className="text-carbon tabular-nums">
                      {formatRupiah(data.order.amount)}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`px-3.5 py-1.5 rounded-full border border-carbon font-label-sm text-xs font-bold ${
                      data.order.paymentStatus === "PAID"
                        ? "bg-mint-pop text-carbon"
                        : "bg-sunburst text-carbon"
                    }`}
                  >
                    {data.order.paymentStatus === "PAID"
                      ? "Pembayaran Lunas"
                      : `Status: ${data.order.paymentStatus}`}
                  </span>
                  {data.order.paymentStatus !== "PAID" && (
                    <button
                      type="button"
                      disabled={refreshing}
                      onClick={() => {
                        setRefreshing(true);
                        void fetchOrder();
                      }}
                      className="min-h-[38px] px-4 py-1.5 rounded-full border border-carbon bg-paper-white text-carbon text-xs font-bold hover:bg-soft-mist"
                    >
                      {refreshing ? "Memeriksa..." : "Periksa Ulang Status"}
                    </button>
                  )}
                </div>
              </div>

              {/* Package Inclusion Matrix */}
              <div className="bg-sky-wash/55 border border-carbon rounded-2xl p-5">
                <p className="font-label-md text-xs text-carbon uppercase tracking-wider font-bold mb-3">
                  Cakupan Paket {data.packageConfig.name}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-sm">
                  <div className="bg-paper-white border border-carbon/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-on-surface-variant">File AAB</span>
                    <span className="font-bold text-carbon">Wajib</span>
                  </div>
                  <div className="bg-paper-white border border-carbon/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-on-surface-variant">Icon Aplikasi</span>
                    <span className="font-bold text-primary">
                      {data.packageConfig.includesIcon ? "Dibuatkan Tim" : "Wajib"}
                    </span>
                  </div>
                  <div className="bg-paper-white border border-carbon/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-on-surface-variant">Banner Graphic</span>
                    <span className="font-bold text-primary">
                      {data.packageConfig.includesFeatureGraphic ? "Dibuatkan Tim" : "Wajib"}
                    </span>
                  </div>
                  <div className="bg-paper-white border border-carbon/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-on-surface-variant">Screenshot</span>
                    <span className="font-bold text-primary">
                      {data.packageConfig.includesScreenshots ? "Dibuatkan Tim" : "Wajib"}
                    </span>
                  </div>
                  <div className="bg-paper-white border border-carbon/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-on-surface-variant">Privacy Policy</span>
                    <span className="font-bold text-primary">
                      {data.packageConfig.includesPrivacyPolicy
                        ? "Dibuatkan Tim"
                        : "Wajib (URL)"}
                    </span>
                  </div>
                  <div className="bg-paper-white border border-carbon/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-on-surface-variant">Optimasi Listing</span>
                    <span className="font-bold text-primary">
                      {data.packageConfig.includesStoreListing ? "Termasuk" : "Standar"}
                    </span>
                  </div>
                </div>
              </div>

              {data.order.paymentStatus !== "PAID" ? (
                <div className="bg-paper-white border border-carbon rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-carbon font-bold">
                    <IconClock className="w-5 h-5 text-primary" />
                    <span>Menunggu Konfirmasi Pembayaran Lunas</span>
                  </div>
                  <p className="text-sm text-on-surface-variant">
                    Formulir unggah file AAB dan aset aplikasi akan otomatis terbuka setelah
                    pembayaran Anda berstatus lunas. Jika Anda baru saja membayar, klik tombol
                    Periksa Ulang Status di atas.
                  </p>
                </div>
              ) : !data.canEdit ? (
                <div className="bg-paper-white border-2 border-carbon rounded-2xl p-6 sm:p-8 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lavender border border-carbon text-xs font-bold text-carbon">
                    <IconLock className="w-3.5 h-3.5" />
                    <span>{data.statusLabel}</span>
                  </div>
                  <h3 className="font-headline-md text-xl text-carbon">
                    Berkas Terkunci Selama Proses Publikasi
                  </h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    Aplikasi <strong>{data.submission?.appName}</strong> sedang berada pada tahap{" "}
                    <strong>{data.statusLabel}</strong>. Perubahan berkas tidak lagi tersedia dari
                    halaman ini agar tidak mengganggu peninjauan Google Play Store.
                  </p>
                  {data.submission?.adminNotes && (
                    <div className="p-4 rounded-xl bg-sunburst/25 border border-carbon/25 text-sm text-carbon">
                      <p className="text-xs font-bold uppercase tracking-wider mb-1">
                        Catatan Tim Publikasi
                      </p>
                      <p className="whitespace-pre-line">{data.submission.adminNotes}</p>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href="/dashboard/user/playstore-uploads"
                      className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-sm font-bold hover:bg-primary transition-colors"
                    >
                      <span>Buka Dashboard Upload Aplikasi</span>
                    </Link>
                    {data.submission?.playStoreUrl && (
                      <a
                        href={data.submission.playStoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-carbon bg-mint-pop text-carbon font-label-md text-sm font-bold hover:bg-mint-pop/80 transition-colors"
                      >
                        <span>Buka di Google Play Store</span>
                        <IconArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {data.submission && (
                    <div className="bg-mint-pop/25 border-2 border-carbon rounded-2xl p-6 space-y-4">
                      <div className="flex items-start gap-3">
                        <IconCheckCircle className="w-6 h-6 text-carbon shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-headline-sm text-headline-sm text-carbon">
                            Berkas Aplikasi Sudah Tersimpan
                          </h3>
                          <p className="text-sm text-carbon/85 mt-1">
                            Aplikasi <strong>{data.submission.appName}</strong> (berkas{" "}
                            <span className="font-semibold">
                              {data.submission.aabOriginalName}
                            </span>
                            ) saat ini berstatus <strong>{data.statusLabel}</strong>. Anda masih
                            dapat memperbarui berkas di bawah sebelum masuk tahap tinjauan Google
                            Play.
                          </p>
                          {data.submission.adminNotes && (
                            <p className="text-sm text-carbon mt-2 p-3 rounded-xl bg-paper-white border border-carbon/20">
                              <strong>Catatan Tim Publikasi:</strong> {data.submission.adminNotes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <Link
                          href="/dashboard/user/playstore-uploads"
                          className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-xs font-bold hover:bg-soft-mist transition-colors"
                        >
                          <span>Lihat di Dashboard</span>
                        </Link>
                        <a
                          href={data.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-xs font-bold hover:bg-primary hover:border-primary transition-colors"
                        >
                          <IconMessageSquare className="w-4 h-4" />
                          <span>Hubungi Tim via WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  )}

                  <form
                    onSubmit={handleSubmit}
                    className="bg-paper-white border border-carbon rounded-2xl p-6 sm:p-8 space-y-6"
                  >
                    <div className="border-b border-carbon/15 pb-4">
                      <h2 className="font-headline-md text-headline-sm text-carbon flex items-center gap-2">
                        <IconSmartphone className="w-5 h-5 text-primary" />
                        <span>Detail Aplikasi &amp; Unggahan Berkas</span>
                      </h2>
                      <p className="text-xs text-on-surface-variant mt-1">
                        Pastikan seluruh informasi akurat sesuai identitas aplikasi Android Anda.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="ps-appName" className="font-label-md text-xs font-bold text-carbon">
                          Nama Aplikasi di Play Store *
                        </label>
                        <input
                          id="ps-appName"
                          type="text"
                          required
                          maxLength={80}
                          value={appName}
                          onChange={(e) => setAppName(e.target.value)}
                          placeholder="Contoh: Toko Berkah Nusantara"
                          className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px]"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="ps-pkgId" className="font-label-md text-xs font-bold text-carbon">
                          Application ID / Package Name (Opsional)
                        </label>
                        <input
                          id="ps-pkgId"
                          type="text"
                          maxLength={120}
                          value={packageIdName}
                          onChange={(e) => setPackageIdName(e.target.value)}
                          placeholder="Contoh: com.perusahaan.aplikasi"
                          className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px]"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="ps-category" className="font-label-md text-xs font-bold text-carbon">
                          Kategori Aplikasi *
                        </label>
                        <select
                          id="ps-category"
                          value={appCategory}
                          onChange={(e) => setAppCategory(e.target.value)}
                          className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px]"
                        >
                          {APP_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="ps-audience" className="font-label-md text-xs font-bold text-carbon">
                          Target Usia Pengguna
                        </label>
                        <input
                          id="ps-audience"
                          type="text"
                          value={targetAudience}
                          onChange={(e) => setTargetAudience(e.target.value)}
                          placeholder="Contoh: Umum (13 tahun ke atas)"
                          className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px]"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="ps-email" className="font-label-md text-xs font-bold text-carbon">
                          Email Dukungan Developer *
                        </label>
                        <input
                          id="ps-email"
                          type="email"
                          required
                          value={supportEmail}
                          onChange={(e) => setSupportEmail(e.target.value)}
                          placeholder="support@domainanda.com"
                          className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px]"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="ps-web" className="font-label-md text-xs font-bold text-carbon">
                          Website Aplikasi (Opsional)
                        </label>
                        <input
                          id="ps-web"
                          type="url"
                          value={supportWebsite}
                          onChange={(e) => setSupportWebsite(e.target.value)}
                          placeholder="https://domainanda.com"
                          className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="ps-shortDesc" className="font-label-md text-xs font-bold text-carbon">
                        Deskripsi Singkat (Maksimal 80 karakter) *
                      </label>
                      <input
                        id="ps-shortDesc"
                        type="text"
                        required
                        maxLength={80}
                        value={shortDescription}
                        onChange={(e) => setShortDescription(e.target.value)}
                        placeholder="Ringkasan satu kalimat mengenai fungsi utama aplikasi Anda"
                        className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px]"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="ps-fullDesc" className="font-label-md text-xs font-bold text-carbon">
                        Deskripsi Lengkap Aplikasi *
                      </label>
                      <textarea
                        id="ps-fullDesc"
                        required
                        rows={5}
                        maxLength={4000}
                        value={fullDescription}
                        onChange={(e) => setFullDescription(e.target.value)}
                        placeholder="Jelaskan fitur utama, manfaat, dan cara penggunaan aplikasi Anda..."
                        className="w-full px-4 py-3 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                      />
                    </div>

                    {/* Wajib: File AAB */}
                    <div className="p-5 rounded-2xl border-2 border-carbon bg-sunburst/15 space-y-2">
                      <label htmlFor="ps-aab" className="font-label-md text-sm font-bold text-carbon flex items-center gap-2">
                        <IconUpload className="w-4 h-4 text-carbon" />
                        <span>
                          File Android App Bundle (.aab){" "}
                          {data.submission ? "(Opsional jika tidak mengganti)" : "* Wajib"}
                        </span>
                      </label>
                      <p className="text-xs text-on-surface-variant">
                        Format wajib .aab (maksimal 150 MB). Disimpan aman pada direktori privat
                        server.
                      </p>
                      <input
                        id="ps-aab"
                        type="file"
                        accept=".aab"
                        required={!data.submission}
                        onChange={(e) => setAabFile(e.target.files?.[0] || null)}
                        className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border file:border-carbon file:bg-paper-white file:text-carbon file:font-bold"
                      />
                      {aabFile && (
                        <p className="text-xs font-bold text-carbon">
                          Terpilih: {aabFile.name} ({(aabFile.size / (1024 * 1024)).toFixed(2)} MB)
                        </p>
                      )}
                    </div>

                    {/* Dynamic Fields Based on Package Inclusions */}
                    <div className="space-y-4 pt-2 border-t border-carbon/15">
                      <h3 className="font-headline-sm text-base text-carbon">
                        Aset Visual &amp; Kebijakan Privasi (Menyesuaikan Paket Anda)
                      </h3>

                      {/* Icon with live preview */}
                      {!data.packageConfig.includesIcon ? (
                        <div className="p-4 rounded-xl border border-carbon/30 bg-surface-container-low space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <label htmlFor="ps-icon" className="font-label-md text-xs font-bold text-carbon">
                              Icon Aplikasi (PNG / JPG 512x512 px){" "}
                              {data.submission ? "(Opsional update)" : "* Wajib"}
                            </label>
                            {iconPreview && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => iconInputRef.current?.click()}
                                  className="px-3 py-1 rounded-full border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist"
                                >
                                  Ganti Foto
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSelectIcon(null)}
                                  className="px-3 py-1 rounded-full border border-error bg-error-container text-xs font-bold text-on-error-container inline-flex items-center gap-1"
                                >
                                  <IconTrash className="w-3.5 h-3.5" />
                                  <span>Hapus</span>
                                </button>
                              </div>
                            )}
                          </div>
                          <input
                            ref={iconInputRef}
                            id="ps-icon"
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp"
                            onChange={(e) => handleSelectIcon(e.target.files?.[0] || null)}
                            className="w-full text-sm file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border file:border-carbon file:bg-paper-white file:text-carbon file:font-bold"
                          />
                          {iconPreview && (
                            <div className="flex items-center gap-4 pt-1">
                              <div className="w-24 h-24 rounded-2xl border-2 border-carbon bg-paper-white overflow-hidden shrink-0">
                                <img
                                  src={iconPreview}
                                  alt="Pratinjau Icon Aplikasi"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="text-xs text-on-surface-variant">
                                <p className="font-bold text-carbon">{iconFile?.name}</p>
                                <p>
                                  {iconFile ? `${(iconFile.size / 1024).toFixed(0)} KB` : ""}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl border border-carbon/20 bg-mint-pop/20 text-sm text-carbon flex items-center justify-between gap-3">
                          <span>Pembuatan Icon Aplikasi (512x512 px)</span>
                          <span className="font-bold text-xs px-2.5 py-1 rounded-full bg-paper-white border border-carbon">
                            Dibuatkan Tim
                          </span>
                        </div>
                      )}

                      {/* Feature Graphic with live preview */}
                      {!data.packageConfig.includesFeatureGraphic ? (
                        <div className="p-4 rounded-xl border border-carbon/30 bg-surface-container-low space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <label htmlFor="ps-banner" className="font-label-md text-xs font-bold text-carbon">
                              Banner Feature Graphic (PNG / JPG 1024x500 px){" "}
                              {data.submission ? "(Opsional update)" : "* Wajib"}
                            </label>
                            {bannerPreview && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => bannerInputRef.current?.click()}
                                  className="px-3 py-1 rounded-full border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist"
                                >
                                  Ganti Foto
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSelectBanner(null)}
                                  className="px-3 py-1 rounded-full border border-error bg-error-container text-xs font-bold text-on-error-container inline-flex items-center gap-1"
                                >
                                  <IconTrash className="w-3.5 h-3.5" />
                                  <span>Hapus</span>
                                </button>
                              </div>
                            )}
                          </div>
                          <input
                            ref={bannerInputRef}
                            id="ps-banner"
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp"
                            onChange={(e) => handleSelectBanner(e.target.files?.[0] || null)}
                            className="w-full text-sm file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border file:border-carbon file:bg-paper-white file:text-carbon file:font-bold"
                          />
                          {bannerPreview && (
                            <div className="space-y-1.5 pt-1">
                              <div className="w-full max-w-md aspect-[1024/500] rounded-xl border-2 border-carbon bg-paper-white overflow-hidden">
                                <img
                                  src={bannerPreview}
                                  alt="Pratinjau Banner Feature Graphic"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <p className="text-xs font-semibold text-carbon">
                                {featureGraphicFile?.name}
                              </p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl border border-carbon/20 bg-mint-pop/20 text-sm text-carbon flex items-center justify-between gap-3">
                          <span>Pembuatan Banner Feature Graphic (1024x500 px)</span>
                          <span className="font-bold text-xs px-2.5 py-1 rounded-full bg-paper-white border border-carbon">
                            Dibuatkan Tim
                          </span>
                        </div>
                      )}

                      {/* Screenshots with live grid previews & add/delete */}
                      {!data.packageConfig.includesScreenshots ? (
                        <div className="p-4 rounded-xl border border-carbon/30 bg-surface-container-low space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label htmlFor="ps-shots" className="font-label-md text-xs font-bold text-carbon">
                              Screenshot Aplikasi (Minimal 2 gambar, maksimal 8 gambar){" "}
                              {data.submission ? "(Opsional update)" : "* Wajib"}
                            </label>
                            {screenshotItems.length < 8 && (
                              <button
                                type="button"
                                onClick={() => shotsInputRef.current?.click()}
                                className="px-3.5 py-1.5 rounded-full border border-carbon bg-paper-white text-xs font-bold text-carbon inline-flex items-center gap-1.5 hover:bg-soft-mist"
                              >
                                <IconCamera className="w-3.5 h-3.5" />
                                <span>
                                  {screenshotItems.length > 0 ? "Tambah Foto" : "Pilih Foto"}
                                </span>
                              </button>
                            )}
                          </div>
                          <input
                            ref={shotsInputRef}
                            id="ps-shots"
                            type="file"
                            multiple
                            accept=".png,.jpg,.jpeg,.webp"
                            onChange={(e) => handleAddScreenshots(e.target.files)}
                            className="hidden"
                          />
                          {screenshotItems.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                              {screenshotItems.map((shot, idx) => (
                                <div
                                  key={shot.id}
                                  className="relative group rounded-xl border border-carbon bg-paper-white overflow-hidden"
                                >
                                  <div className="aspect-[9/16] bg-soft-mist overflow-hidden">
                                    <img
                                      src={shot.url}
                                      alt={`Screenshot ${idx + 1}`}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="p-2 flex items-center justify-between gap-1 bg-paper-white border-t border-carbon/15">
                                    <span className="text-[11px] font-bold text-carbon truncate">
                                      #{idx + 1}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveScreenshot(shot.id)}
                                      className="px-2 py-0.5 rounded-md bg-error-container text-on-error-container text-[11px] font-bold inline-flex items-center gap-1 hover:bg-error hover:text-paper-white transition-colors"
                                    >
                                      <IconTrash className="w-3 h-3" />
                                      <span>Hapus</span>
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-on-surface-variant">
                              Belum ada screenshot dipilih. Klik tombol Pilih Foto untuk menambahkan
                              pratinjau.
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl border border-carbon/20 bg-mint-pop/20 text-sm text-carbon flex items-center justify-between gap-3">
                          <span>Pembuatan Rangkaian Screenshot Promosi Toko</span>
                          <span className="font-bold text-xs px-2.5 py-1 rounded-full bg-paper-white border border-carbon">
                            Dibuatkan Tim
                          </span>
                        </div>
                      )}

                      {/* Privacy Policy */}
                      {!data.packageConfig.includesPrivacyPolicy ? (
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="ps-privacy" className="font-label-md text-xs font-bold text-carbon">
                            Tautan URL Privacy Policy (HTTPS) * Wajib
                          </label>
                          <input
                            id="ps-privacy"
                            type="url"
                            required
                            value={privacyPolicyUrl}
                            onChange={(e) => setPrivacyPolicyUrl(e.target.value)}
                            placeholder="https://domainanda.com/privacy-policy"
                            className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px]"
                          />
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl border border-carbon/20 bg-mint-pop/20 text-sm text-carbon flex items-center justify-between gap-3">
                          <span>Halaman Privacy Policy Resmi HTTPS</span>
                          <span className="font-bold text-xs px-2.5 py-1 rounded-full bg-paper-white border border-carbon">
                            Dibuatkan Tim
                          </span>
                        </div>
                      )}

                      {/* Design Brief when any creative asset is included */}
                      {(data.packageConfig.includesIcon ||
                        data.packageConfig.includesFeatureGraphic ||
                        data.packageConfig.includesScreenshots) && (
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="ps-brief" className="font-label-md text-xs font-bold text-carbon">
                            Arahan Warna, Gaya Desain &amp; Catatan untuk Tim (Opsional)
                          </label>
                          <textarea
                            id="ps-brief"
                            rows={3}
                            maxLength={2000}
                            value={designBrief}
                            onChange={(e) => setDesignBrief(e.target.value)}
                            placeholder="Tuliskan warna dominan brand, teks headline untuk banner, atau fitur utama yang ingin ditonjolkan pada screenshot..."
                            className="w-full px-4 py-3 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                          />
                        </div>
                      )}
                    </div>

                    <RecaptchaWidget
                      onTokenChange={setRecaptchaToken}
                      resetSignal={captchaReset}
                    />

                    {formError && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl border border-error bg-error-container text-on-error-container text-sm font-semibold"
                      >
                        {formError}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                      <p className="text-xs text-on-surface-variant inline-flex items-center gap-1.5">
                        <IconShield className="w-4 h-4 text-primary shrink-0" />
                        <span>Seluruh berkas tervalidasi dan tersimpan aman untuk tim publikasi</span>
                      </p>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="min-h-[48px] px-7 py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-md shadow-[3px_3px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors disabled:opacity-50"
                      >
                        {submitting ? "Mengunggah Berkas..." : "Kirim Berkas & Lanjutkan"}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function PlayStoreOrderSubmissionPage({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const { orderCode } = use(params);
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center text-sm text-on-surface-variant">
          Memuat formulir pesanan...
        </div>
      }
    >
      <PlayStoreOrderSubmissionContent orderCode={orderCode} />
    </Suspense>
  );
}
