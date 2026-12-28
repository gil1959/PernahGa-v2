"use client";

import { useEffect, useState } from "react";
import {
  IconArrowUpRight,
  IconCheck,
  IconGlobe,
  IconLock,
  IconMessageSquare,
  IconReceipt,
  IconShield,
  IconZap,
} from "@/components/Icons";

type SettingsState = {
  adminWhatsapp: string;
  midtransEnabled: boolean;
  midtransIsProduction: boolean;
  midtransMerchantId: string;
  midtransClientKey: string;
  midtransServerKey: string;
  recaptchaEnabled: boolean;
  recaptchaSiteKey: string;
  recaptchaSecretKey: string;
  recaptchaAdminUrl: string;
  googleAuthEnabled: boolean;
  googleClientId: string;
  googleClientSecret: string;
  metaEnabled: boolean;
  metaAppId: string;
  metaAppSecret: string;
  metaConfigId: string;
  metaWebhookVerifyToken: string;
  hermesEnabled: boolean;
  hermesApiUrl: string;
  hermesApiKey: string;
  hermesTextModel: string;
  hermesImageModel: string;
  waGatewayUrl: string;
  waGatewayApiKey: string;
  smtpEnabled: boolean;
  smtpHost: string;
  smtpPort: string;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
};

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copiedField, setCopiedField] = useState("");
  const [originInfo, setOriginInfo] = useState({ host: "pernahga.com", origin: "https://pernahga.com" });

  const [formData, setFormData] = useState<SettingsState>({
    adminWhatsapp: "6281538724063",
    midtransEnabled: false,
    midtransIsProduction: false,
    midtransMerchantId: "",
    midtransClientKey: "",
    midtransServerKey: "",
    recaptchaEnabled: false,
    recaptchaSiteKey: "",
    recaptchaSecretKey: "",
    recaptchaAdminUrl: "https://www.google.com/recaptcha/admin/create",
    googleAuthEnabled: false,
    googleClientId: "",
    googleClientSecret: "",
    metaEnabled: false,
    metaAppId: "",
    metaAppSecret: "",
    metaConfigId: "",
    metaWebhookVerifyToken: "",
    hermesEnabled: false,
    hermesApiUrl: "https://openrouter.ai/api/v1",
    hermesApiKey: "",
    hermesTextModel: "google/gemini-2.5-flash",
    hermesImageModel: "black-forest-labs/flux.2-klein",
    waGatewayUrl: "",
    waGatewayApiKey: "",
    smtpEnabled: false,
    smtpHost: "",
    smtpPort: "",
    smtpUser: "",
    smtpPass: "",
    smtpFrom: "",
  });

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (typeof window !== "undefined") {
          setOriginInfo({
            host: window.location.hostname,
            origin: window.location.origin,
          });
        }
        if (!data.error) {
          setFormData({
            adminWhatsapp: data.adminWhatsapp || "6281538724063",
            midtransEnabled: Boolean(data.midtransEnabled),
            midtransIsProduction: Boolean(data.midtransIsProduction),
            midtransMerchantId: data.midtransMerchantId || "",
            midtransClientKey: data.midtransClientKey || "",
            midtransServerKey: data.midtransServerKey || "",
            recaptchaEnabled: Boolean(data.recaptchaEnabled),
            recaptchaSiteKey: data.recaptchaSiteKey || "",
            recaptchaSecretKey: data.recaptchaSecretKey || "",
            recaptchaAdminUrl:
              data.recaptchaAdminUrl || "https://www.google.com/recaptcha/admin/create",
            googleAuthEnabled: Boolean(data.googleAuthEnabled),
            googleClientId: data.googleClientId || "",
            googleClientSecret: data.googleClientSecret || "",
            metaEnabled: Boolean(data.metaEnabled),
            metaAppId: data.metaAppId || "",
            metaAppSecret: data.metaAppSecret || "",
            metaConfigId: data.metaConfigId || "",
            metaWebhookVerifyToken: data.metaWebhookVerifyToken || "",
            hermesEnabled: Boolean(data.hermesEnabled),
            hermesApiUrl: data.hermesApiUrl || "https://openrouter.ai/api/v1",
            hermesApiKey: data.hermesApiKey || "",
            hermesTextModel: data.hermesTextModel || "google/gemini-2.5-flash",
            hermesImageModel: data.hermesImageModel || "black-forest-labs/flux.2-klein",
            waGatewayUrl: data.waGatewayUrl || "",
            waGatewayApiKey: data.waGatewayApiKey || "",
            smtpEnabled: Boolean(data.smtpEnabled),
            smtpHost: data.smtpHost || "",
            smtpPort: data.smtpPort ? String(data.smtpPort) : "",
            smtpUser: data.smtpUser || "",
            smtpPass: data.smtpPass || "",
            smtpFrom: data.smtpFrom || "",
          });
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target;
    const { name, value } = target;
    if (target instanceof HTMLInputElement && target.type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: target.checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const copyValue = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(""), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Seluruh pengaturan sistem berhasil disimpan.");
      } else {
        setError(data.error || "Gagal menyimpan pengaturan.");
      }
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="p-6 lg:p-8 max-w-4xl mx-auto text-sm text-on-surface-variant">
        Memuat pengaturan sistem...
      </main>
    );
  }

  const webhookUrl = `${originInfo.origin}/api/payments/midtrans/notification`;
  const googleCallbackUrl = `${originInfo.origin}/api/auth/google/callback`;
  const metaCallbackUrl = `${originInfo.origin}/api/auth/meta/callback`;
  const metaDeauthorizeUrl = `${originInfo.origin}/api/webhooks/meta/deauthorize`;
  const metaDataDeletionUrl = `${originInfo.origin}/api/webhooks/meta/data-deletion`;
  const metaDataDeletionInfoUrl = `${originInfo.origin}/legal/penghapusan-data`;
  const whatsappWebhookUrl = `${originInfo.origin}/api/webhooks/whatsapp`;

  const generateWebhookToken = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let token = "pg_meta_";
    for (let i = 0; i < 24; i++) {
      token += chars[Math.floor(Math.random() * chars.length)];
    }
    setFormData((prev) => ({ ...prev, metaWebhookVerifyToken: token }));
  };

  return (
    <main className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Pengaturan Sistem
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Kelola nomor WhatsApp konfirmasi, kredensial Payment Gateway Midtrans, keamanan Google
          reCAPTCHA, Login dengan Google, dan konfigurasi email SMTP.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. WhatsApp Admin */}
        <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-carbon/15 pb-3">
            <span className="w-9 h-9 rounded-xl bg-mint-pop border border-carbon flex items-center justify-center text-carbon">
              <IconMessageSquare className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-headline-sm text-base text-carbon">
                WhatsApp Konfirmasi Pesanan
              </h2>
              <p className="text-xs text-on-surface-variant">
                Nomor tujuan pengalihan otomatis begitu pembayaran Midtrans pelanggan berhasil.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="adminWhatsapp" className="font-label-md text-xs font-bold text-carbon">
              Nomor WhatsApp Admin (Awali 62 tanpa spasi atau tanda tambah)
            </label>
            <input
              id="adminWhatsapp"
              type="text"
              name="adminWhatsapp"
              value={formData.adminWhatsapp}
              onChange={handleChange}
              placeholder="6281538724063"
              className="min-h-[44px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
              required
            />
          </div>
        </section>

        {/* 2. Midtrans Payment Gateway */}
        <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-carbon/15 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-sky-wash border border-carbon flex items-center justify-center text-carbon">
                <IconReceipt className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-headline-sm text-base text-carbon">
                  Payment Gateway Midtrans Snap
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Masukkan Merchant ID, Client Key, dan Server Key dari dashboard Midtrans Anda.
                </p>
              </div>
            </div>
            <a
              href={
                formData.midtransIsProduction
                  ? "https://dashboard.midtrans.com/settings/config_info"
                  : "https://dashboard.sandbox.midtrans.com/settings/config_info"
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline shrink-0"
            >
              <span>Buka Dashboard Midtrans</span>
              <IconArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                name="midtransEnabled"
                checked={formData.midtransEnabled}
                onChange={handleChange}
                className="w-5 h-5 accent-primary rounded border-carbon"
              />
              <span className="font-label-md text-sm font-bold text-carbon">
                Aktifkan Pembayaran Midtrans
              </span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                name="midtransIsProduction"
                checked={formData.midtransIsProduction}
                onChange={handleChange}
                className="w-5 h-5 accent-primary rounded border-carbon"
              />
              <span className="font-label-md text-sm font-bold text-carbon">
                Mode Production (Kosongkan untuk Sandbox)
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="midtransMerchantId" className="font-label-md text-xs font-bold text-carbon">
                Merchant ID (Opsional)
              </label>
              <input
                id="midtransMerchantId"
                type="text"
                name="midtransMerchantId"
                value={formData.midtransMerchantId}
                onChange={handleChange}
                placeholder="G123456789"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="midtransClientKey" className="font-label-md text-xs font-bold text-carbon">
                Client Key Midtrans
              </label>
              <input
                id="midtransClientKey"
                type="text"
                name="midtransClientKey"
                value={formData.midtransClientKey}
                onChange={handleChange}
                placeholder="SB Mid client key atau Mid client key"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.midtransEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="midtransServerKey" className="font-label-md text-xs font-bold text-carbon">
                Server Key Midtrans (Rahasia)
              </label>
              <input
                id="midtransServerKey"
                type="password"
                name="midtransServerKey"
                value={formData.midtransServerKey}
                onChange={handleChange}
                placeholder="Masukkan Server Key Midtrans"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.midtransEnabled}
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-carbon/20 bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-carbon">
                Payment Notification URL (Tempel di Midtrans Settings &gt; Configuration)
              </p>
              <p className="text-xs text-on-surface-variant break-all mt-0.5">{webhookUrl}</p>
            </div>
            <button
              type="button"
              onClick={() => void copyValue("webhook", webhookUrl)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist shrink-0 inline-flex items-center gap-1.5"
            >
              {copiedField === "webhook" && <IconCheck className="w-3.5 h-3.5 text-primary" />}
              <span>{copiedField === "webhook" ? "Tersalin" : "Salin URL"}</span>
            </button>
          </div>
        </section>

        {/* 3. Google reCAPTCHA */}
        <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-carbon/15 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-sunburst border border-carbon flex items-center justify-center text-carbon">
                <IconShield className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-headline-sm text-base text-carbon">
                  Keamanan Form Google reCAPTCHA v2
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Melindungi form Login, Daftar, Lupa Password, Checkout, dan Unggah Aset Play Store
                  dari bot dan brute force.
                </p>
              </div>
            </div>

            <a
              href={formData.recaptchaAdminUrl || "https://www.google.com/recaptcha/admin/create"}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-4 py-1.5 rounded-full border border-carbon bg-sunburst text-carbon text-xs font-bold inline-flex items-center gap-1.5 hover:bg-mint-pop transition-colors shrink-0"
            >
              <span>Buka Konsol Google reCAPTCHA</span>
              <IconArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              name="recaptchaEnabled"
              checked={formData.recaptchaEnabled}
              onChange={handleChange}
              className="w-5 h-5 accent-primary rounded border-carbon"
            />
            <span className="font-label-md text-sm font-bold text-carbon">
              Aktifkan Verifikasi Google reCAPTCHA pada Seluruh Form Publik
            </span>
          </label>

          <div className="p-3.5 rounded-xl border border-carbon/20 bg-sky-wash/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-carbon">
                Domain Situs untuk Didaftarkan di Konsol reCAPTCHA (Pilih Challenge v2 Checkbox)
              </p>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Domain aktif saat ini: <strong className="text-carbon">{originInfo.host}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => void copyValue("domain", originInfo.host)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist shrink-0 inline-flex items-center gap-1.5"
            >
              {copiedField === "domain" && <IconCheck className="w-3.5 h-3.5 text-primary" />}
              <span>{copiedField === "domain" ? "Tersalin" : "Salin Domain"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="recaptchaSiteKey" className="font-label-md text-xs font-bold text-carbon">
                reCAPTCHA Site Key (Publik)
              </label>
              <input
                id="recaptchaSiteKey"
                type="text"
                name="recaptchaSiteKey"
                value={formData.recaptchaSiteKey}
                onChange={handleChange}
                placeholder="6Lc..."
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.recaptchaEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="recaptchaSecretKey" className="font-label-md text-xs font-bold text-carbon">
                reCAPTCHA Secret Key (Rahasia Server)
              </label>
              <input
                id="recaptchaSecretKey"
                type="password"
                name="recaptchaSecretKey"
                value={formData.recaptchaSecretKey}
                onChange={handleChange}
                placeholder="6Lc..."
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.recaptchaEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="recaptchaAdminUrl" className="font-label-md text-xs font-bold text-carbon">
                Tautan Langsung Konsol Google reCAPTCHA
              </label>
              <input
                id="recaptchaAdminUrl"
                type="url"
                name="recaptchaAdminUrl"
                value={formData.recaptchaAdminUrl}
                onChange={handleChange}
                placeholder="https://www.google.com/recaptcha/admin/create"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
              />
            </div>
          </div>
        </section>

        {/* 4. Login dengan Google (OAuth 2.0) */}
        <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-carbon/15 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-paper-white border border-carbon flex items-center justify-center p-1.5">
                <img
                  src="/icons/google-logo.svg"
                  alt="Logo Google"
                  className="w-5 h-5"
                />
              </span>
              <div>
                <h2 className="font-headline-sm text-base text-carbon">
                  Login &amp; Daftar dengan Google (OAuth 2.0)
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Jika diaktifkan, tombol resmi Masuk &amp; Daftar dengan Google akan tampil di
                  halaman Login dan Register. Jika dinonaktifkan, tombol otomatis disembunyikan.
                </p>
              </div>
            </div>

            <a
              href="https://console.cloud.google.com/apis/credentials"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-4 py-1.5 rounded-full border border-carbon bg-sky-wash text-carbon text-xs font-bold inline-flex items-center gap-1.5 hover:bg-mint-pop transition-colors shrink-0"
            >
              <span>Buka Google Cloud Console</span>
              <IconArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              name="googleAuthEnabled"
              checked={formData.googleAuthEnabled}
              onChange={handleChange}
              className="w-5 h-5 accent-primary rounded border-carbon"
            />
            <span className="font-label-md text-sm font-bold text-carbon">
              Aktifkan Login &amp; Register dengan Google
            </span>
          </label>

          <div className="grid grid-cols-1 gap-2.5">
            <div className="p-3.5 rounded-xl border border-carbon/20 bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-carbon">
                  Authorized JavaScript Origin (Tempel di Google Cloud OAuth Client)
                </p>
                <p className="text-xs text-on-surface-variant break-all mt-0.5">
                  {originInfo.origin}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void copyValue("googleOrigin", originInfo.origin)}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist shrink-0 inline-flex items-center gap-1.5"
              >
                {copiedField === "googleOrigin" && <IconCheck className="w-3.5 h-3.5 text-primary" />}
                <span>{copiedField === "googleOrigin" ? "Tersalin" : "Salin Origin"}</span>
              </button>
            </div>

            <div className="p-3.5 rounded-xl border border-carbon/20 bg-sky-wash/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-carbon">
                  Authorized Redirect URI (Wajib Didaftarkan di Google Cloud OAuth Client)
                </p>
                <p className="text-xs text-on-surface-variant break-all mt-0.5">
                  {googleCallbackUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void copyValue("googleCallback", googleCallbackUrl)}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist shrink-0 inline-flex items-center gap-1.5"
              >
                {copiedField === "googleCallback" && <IconCheck className="w-3.5 h-3.5 text-primary" />}
                <span>{copiedField === "googleCallback" ? "Tersalin" : "Salin URI"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="googleClientId" className="font-label-md text-xs font-bold text-carbon">
                Google Client ID
              </label>
              <input
                id="googleClientId"
                type="text"
                name="googleClientId"
                value={formData.googleClientId}
                onChange={handleChange}
                placeholder="1234567890-xxxx.apps.googleusercontent.com"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.googleAuthEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="googleClientSecret" className="font-label-md text-xs font-bold text-carbon">
                Google Client Secret (Rahasia Server)
              </label>
              <input
                id="googleClientSecret"
                type="password"
                name="googleClientSecret"
                value={formData.googleClientSecret}
                onChange={handleChange}
                placeholder="GOCSPX-..."
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.googleAuthEnabled}
              />
            </div>
          </div>
        </section>

        {/* 5. Integrasi Meta (Facebook, Instagram & WhatsApp) */}
        <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-carbon/15 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-sky-wash border border-carbon flex items-center justify-center text-carbon">
                <IconGlobe className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-headline-sm text-base text-carbon">
                  Integrasi Meta Developer (Instagram, Facebook Page &amp; WhatsApp)
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Simpan App ID, App Secret, Configuration ID, dan Verify Token untuk endpoint
                  OAuth, Deauthorize, Data Deletion, serta Webhook WhatsApp.
                </p>
              </div>
            </div>

            <a
              href="https://developers.facebook.com/apps/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-4 py-1.5 rounded-full border border-carbon bg-sky-wash text-carbon text-xs font-bold inline-flex items-center gap-1.5 hover:bg-mint-pop transition-colors shrink-0"
            >
              <span>Buka Meta Developers</span>
              <IconArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              name="metaEnabled"
              checked={formData.metaEnabled}
              onChange={handleChange}
              className="w-5 h-5 accent-primary rounded border-carbon"
            />
            <span className="font-label-md text-sm font-bold text-carbon">
              Aktifkan Integrasi Meta (Facebook Login for Business &amp; Webhooks)
            </span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="metaAppId" className="font-label-md text-xs font-bold text-carbon">
                Meta App ID
              </label>
              <input
                id="metaAppId"
                type="text"
                name="metaAppId"
                value={formData.metaAppId}
                onChange={handleChange}
                placeholder="1830780598275046"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.metaEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="metaConfigId" className="font-label-md text-xs font-bold text-carbon">
                Facebook Login Configuration ID (config_id)
              </label>
              <input
                id="metaConfigId"
                type="text"
                name="metaConfigId"
                value={formData.metaConfigId}
                onChange={handleChange}
                placeholder="1670324247661183"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.metaEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="metaAppSecret" className="font-label-md text-xs font-bold text-carbon">
                Meta App Secret (Rahasia Server)
              </label>
              <input
                id="metaAppSecret"
                type="password"
                name="metaAppSecret"
                value={formData.metaAppSecret}
                onChange={handleChange}
                placeholder="Masukkan App Secret dari App Settings > Basic"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.metaEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="metaWebhookVerifyToken"
                className="font-label-md text-xs font-bold text-carbon"
              >
                WhatsApp / Meta Webhook Verify Token
              </label>
              <div className="flex gap-2">
                <input
                  id="metaWebhookVerifyToken"
                  type="text"
                  name="metaWebhookVerifyToken"
                  value={formData.metaWebhookVerifyToken}
                  onChange={handleChange}
                  placeholder="pg_meta_..."
                  className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[14px]"
                />
                <button
                  type="button"
                  onClick={generateWebhookToken}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-sunburst/50 text-xs font-bold text-carbon hover:bg-sunburst shrink-0"
                >
                  Buat Acak
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {[
              {
                key: "metaCallback",
                label: "Valid OAuth Redirect URI (Facebook Login for Business > Settings)",
                url: metaCallbackUrl,
              },
              {
                key: "metaDeauth",
                label: "Deauthorize Callback URL (Facebook Login for Business > Settings)",
                url: metaDeauthorizeUrl,
              },
              {
                key: "metaDeletion",
                label: "Data Deletion Request URL (Facebook Login for Business > Settings)",
                url: metaDataDeletionUrl,
              },
              {
                key: "metaDeletionInfo",
                label: "Data Deletion Instructions URL (App Settings > Basic)",
                url: metaDataDeletionInfoUrl,
              },
              {
                key: "waWebhook",
                label: "WhatsApp Webhook Callback URL (WhatsApp > Configuration > Webhooks)",
                url: whatsappWebhookUrl,
              },
            ].map((item) => (
              <div
                key={item.key}
                className="p-3 rounded-xl border border-carbon/20 bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-carbon">{item.label}</p>
                  <p className="text-xs text-on-surface-variant break-all mt-0.5">{item.url}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyValue(item.key, item.url)}
                  className="min-h-[34px] px-3 py-1 rounded-lg border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist shrink-0 inline-flex items-center gap-1.5"
                >
                  {copiedField === item.key && <IconCheck className="w-3.5 h-3.5 text-primary" />}
                  <span>{copiedField === item.key ? "Tersalin" : "Salin"}</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Engine AI Hermes / OpenRouter & Gateway WhatsApp */}
        <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-carbon/15 pb-3">
            <span className="w-9 h-9 rounded-xl bg-mint-pop border border-carbon flex items-center justify-center text-carbon">
              <IconZap className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-headline-sm text-base text-carbon">
                Engine AI Hermes / OpenRouter &amp; Gateway QR WhatsApp
              </h2>
              <p className="text-xs text-on-surface-variant">
                Hubungkan API Hermes di VPS atau provider OpenAI-compatible (OpenRouter / Together
                AI) untuk balasan WA CS AI dan generate foto/caption IG otomatis.
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              name="hermesEnabled"
              checked={formData.hermesEnabled}
              onChange={handleChange}
              className="w-5 h-5 accent-primary rounded border-carbon"
            />
            <span className="font-label-md text-sm font-bold text-carbon">
              Aktifkan Engine AI Hermes (Live Mode — Nonaktifkan jika masih menunggu top-up token)
            </span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="hermesApiUrl" className="font-label-md text-xs font-bold text-carbon">
                Base URL API Hermes / OpenRouter
              </label>
              <input
                id="hermesApiUrl"
                type="url"
                name="hermesApiUrl"
                value={formData.hermesApiUrl}
                onChange={handleChange}
                placeholder="https://openrouter.ai/api/v1"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.hermesEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="hermesApiKey" className="font-label-md text-xs font-bold text-carbon">
                API Key Hermes / Provider (Rahasia)
              </label>
              <input
                id="hermesApiKey"
                type="password"
                name="hermesApiKey"
                value={formData.hermesApiKey}
                onChange={handleChange}
                placeholder="sk-or-v1-..."
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                required={formData.hermesEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="hermesTextModel"
                className="font-label-md text-xs font-bold text-carbon"
              >
                Model Teks (WA CS &amp; Caption)
              </label>
              <input
                id="hermesTextModel"
                type="text"
                name="hermesTextModel"
                value={formData.hermesTextModel}
                onChange={handleChange}
                placeholder="google/gemini-2.5-flash"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="hermesImageModel"
                className="font-label-md text-xs font-bold text-carbon"
              >
                Model Generate Foto (IG / FB)
              </label>
              <input
                id="hermesImageModel"
                type="text"
                name="hermesImageModel"
                value={formData.hermesImageModel}
                onChange={handleChange}
                placeholder="black-forest-labs/flux.2-klein"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="waGatewayUrl" className="font-label-md text-xs font-bold text-carbon">
                URL Gateway QR WhatsApp (Opsional — Hermes/Baileys)
              </label>
              <input
                id="waGatewayUrl"
                type="url"
                name="waGatewayUrl"
                value={formData.waGatewayUrl}
                onChange={handleChange}
                placeholder="http://127.0.0.1:3005"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="waGatewayApiKey"
                className="font-label-md text-xs font-bold text-carbon"
              >
                API Key Gateway QR WhatsApp (Opsional)
              </label>
              <input
                id="waGatewayApiKey"
                type="password"
                name="waGatewayApiKey"
                value={formData.waGatewayApiKey}
                onChange={handleChange}
                placeholder="Secret token gateway"
                className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
              />
            </div>
          </div>
        </section>

        {/* 7. Email SMTP */}
        <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-carbon/15 pb-3">
            <span className="w-9 h-9 rounded-xl bg-lavender border border-carbon flex items-center justify-center text-carbon">
              <IconLock className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-headline-sm text-base text-carbon">
                Email SMTP (Verifikasi OTP &amp; Reset Password)
              </h2>
              <p className="text-xs text-on-surface-variant">
                Jika dinonaktifkan, pendaftar baru otomatis terverifikasi tanpa kode OTP.
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              id="smtpEnabled"
              name="smtpEnabled"
              checked={formData.smtpEnabled}
              onChange={handleChange}
              className="w-5 h-5 accent-primary rounded border-carbon"
            />
            <span className="font-label-md text-sm font-bold text-carbon">
              Aktifkan Pengiriman Email OTP (SMTP)
            </span>
          </label>

          {formData.smtpEnabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="smtpHost" className="font-label-md text-xs font-bold text-carbon">
                  SMTP Host
                </label>
                <input
                  id="smtpHost"
                  type="text"
                  name="smtpHost"
                  value={formData.smtpHost}
                  onChange={handleChange}
                  placeholder="smtp.gmail.com"
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="smtpPort" className="font-label-md text-xs font-bold text-carbon">
                  SMTP Port
                </label>
                <input
                  id="smtpPort"
                  type="number"
                  name="smtpPort"
                  value={formData.smtpPort}
                  onChange={handleChange}
                  placeholder="587"
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="smtpUser" className="font-label-md text-xs font-bold text-carbon">
                  SMTP User (Email)
                </label>
                <input
                  id="smtpUser"
                  type="email"
                  name="smtpUser"
                  value={formData.smtpUser}
                  onChange={handleChange}
                  placeholder="email@gmail.com"
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="smtpPass" className="font-label-md text-xs font-bold text-carbon">
                  SMTP Password / App Password
                </label>
                <input
                  id="smtpPass"
                  type="password"
                  name="smtpPass"
                  value={formData.smtpPass}
                  onChange={handleChange}
                  placeholder="••••••••••••"
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor="smtpFrom" className="font-label-md text-xs font-bold text-carbon">
                  Email Pengirim (From)
                </label>
                <input
                  id="smtpFrom"
                  type="text"
                  name="smtpFrom"
                  value={formData.smtpFrom}
                  onChange={handleChange}
                  placeholder='"PernahGa" <noreply@pernahga.com>'
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
            </div>
          )}
        </section>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl border border-error bg-error-container text-on-error-container text-sm font-semibold"
          >
            {error}
          </div>
        )}
        {success && (
          <div
            role="status"
            className="p-3.5 rounded-xl border border-carbon bg-mint-pop/25 text-carbon text-sm font-semibold"
          >
            {success}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[46px] px-7 py-2.5 rounded-xl bg-carbon text-paper-white font-label-md text-sm font-bold hover:bg-primary transition-colors disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Semua Pengaturan"}
          </button>
        </div>
      </form>
    </main>
  );
}
