"use client";

import { useEffect, useState } from "react";
import type { PublicServicePackage } from "@/lib/packages";
import { formatRupiah } from "@/lib/sanitize";
import RecaptchaWidget from "@/components/RecaptchaWidget";
import {
  IconArrowRight,
  IconCheckCircle,
  IconClose,
  IconMessageSquare,
  IconShield,
} from "@/components/Icons";

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

type PublicConfig = {
  adminWhatsapp: string;
  midtransEnabled: boolean;
  midtransClientKey: string;
  snapScriptUrl: string;
  recaptchaEnabled: boolean;
};

type CheckoutModalProps = {
  pkg: PublicServicePackage | null;
  onClose: () => void;
};

function loadSnapScript(scriptUrl: string, clientKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return resolve();
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-pg-midtrans-snap="true"]'
    );
    if (existing && existing.src === scriptUrl && window.snap?.pay) {
      return resolve();
    }
    if (existing) {
      existing.remove();
    }

    const script = document.createElement("script");
    script.src = scriptUrl;
    script.dataset.clientKey = clientKey;
    script.dataset.pgMidtransSnap = "true";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Gagal memuat antarmuka pembayaran Midtrans."));
    document.head.appendChild(script);
  });
}

export default function CheckoutModal({ pkg, onClose }: CheckoutModalProps) {
  const [config, setConfig] = useState<PublicConfig | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [paidResult, setPaidResult] = useState<{
    orderCode: string;
    whatsappUrl: string;
    playStoreFormUrl: string | null;
  } | null>(null);

  useEffect(() => {
    if (!pkg) return;
    let active = true;
    fetch("/api/public/config")
      .then((res) => res.json())
      .then((data) => {
        if (active) setConfig(data);
      })
      .catch(() => null);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      active = false;
      window.removeEventListener("keydown", onKey);
    };
  }, [pkg, onClose]);

  if (!pkg) return null;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!config?.midtransEnabled || !config.midtransClientKey) {
      setError(
        "Pembayaran Midtrans belum diaktifkan oleh Admin. Silakan konfirmasi melalui WhatsApp Admin."
      );
      return;
    }

    if (config.recaptchaEnabled && !recaptchaToken) {
      setError("Harap centang verifikasi reCAPTCHA sebelum melanjutkan pembayaran.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/midtrans/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg.id,
          customerName,
          customerEmail,
          customerPhone,
          recaptchaToken,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal memproses transaksi.");
        setCaptchaReset((n) => n + 1);
        setSubmitting(false);
        return;
      }

      await loadSnapScript(config.snapScriptUrl, config.midtransClientKey);
      if (!window.snap?.pay) {
        throw new Error("Popup pembayaran Midtrans tidak tersedia di browser Anda.");
      }

      const verifyAndRedirect = async () => {
        const statusRes = await fetch(
          `/api/payments/status/${encodeURIComponent(data.orderCode)}?token=${encodeURIComponent(
            data.accessToken
          )}`
        );
        const statusData = await statusRes.json().catch(() => null);
        const nextFormUrl = statusData?.playStoreFormUrl || null;
        const waUrl = statusData?.whatsappUrl || `https://wa.me/${config.adminWhatsapp}`;

        setPaidResult({
          orderCode: data.orderCode,
          whatsappUrl: waUrl,
          playStoreFormUrl: nextFormUrl,
        });

        if (nextFormUrl) {
          window.location.href = nextFormUrl;
        } else {
          window.open(waUrl, "_blank", "noopener,noreferrer");
        }
      };

      window.snap.pay(data.snapToken, {
        onSuccess: () => {
          void verifyAndRedirect();
        },
        onPending: () => {
          setError(
            `Transaksi ${data.orderCode} masih menunggu pembayaran. Selesaikan pembayaran pada instruksi Midtrans lalu muat ulang.`
          );
          setSubmitting(false);
        },
        onError: () => {
          setError("Pembayaran gagal diproses oleh Midtrans. Silakan coba kembali.");
          setCaptchaReset((n) => n + 1);
          setSubmitting(false);
        },
        onClose: () => {
          setSubmitting(false);
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan jaringan.");
      setCaptchaReset((n) => n + 1);
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-carbon/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="w-full max-w-lg bg-paper-white border-2 border-carbon rounded-[28px] shadow-[6px_6px_0px_#000000] overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 bg-sky-wash border-b border-carbon flex items-center justify-between gap-4">
          <div>
            <h2
              id="checkout-modal-title"
              className="font-headline-md text-headline-sm text-carbon"
            >
              Pembayaran Paket {pkg.name}
            </h2>
            <p className="font-label-sm text-xs text-on-primary-fixed/80 mt-0.5 tabular-nums">
              {formatRupiah(pkg.price)} · {pkg.billingCycle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir pembayaran"
            className="w-10 h-10 rounded-xl border border-carbon bg-paper-white text-carbon flex items-center justify-center hover:bg-soft-mist transition-colors shrink-0"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {paidResult ? (
            <div className="space-y-5 text-center py-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-mint-pop border border-carbon flex items-center justify-center text-carbon">
                <IconCheckCircle className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-headline-md text-headline-md text-carbon mb-1">
                  Pembayaran Berhasil Diterima
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Kode pesanan Anda adalah <strong className="text-carbon">{paidResult.orderCode}</strong>.
                  {paidResult.playStoreFormUrl
                    ? " Silakan lanjut ke halaman pengisian data dan unggah berkas aplikasi Anda."
                    : " Silakan lanjutkan konfirmasi ke WhatsApp Admin agar layanan segera diproses."}
                </p>
              </div>
              <div className="flex flex-col gap-3">
                {paidResult.playStoreFormUrl ? (
                  <a
                    href={paidResult.playStoreFormUrl}
                    className="min-h-[46px] w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-primary hover:border-primary transition-colors"
                  >
                    <span>Isi Formulir Aset Aplikasi</span>
                    <IconArrowRight className="w-4 h-4" />
                  </a>
                ) : (
                  <a
                    href={paidResult.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-carbon bg-mint-pop text-carbon font-label-md text-label-md shadow-[3px_3px_0px_#000000] hover:bg-sunburst transition-colors"
                  >
                    <IconMessageSquare className="w-4 h-4" />
                    <span>Konfirmasi Pesanan ke WhatsApp Admin</span>
                  </a>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handlePay} className="space-y-4">
              <div className="p-4 rounded-2xl border border-carbon/20 bg-surface-container-low">
                <p className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                  Ringkasan Pembelian
                </p>
                <div className="flex items-baseline justify-between gap-3 mt-1">
                  <span className="font-headline-sm text-base text-carbon">{pkg.name}</span>
                  <span className="font-display-lg text-[28px] leading-none text-carbon tabular-nums">
                    {formatRupiah(pkg.price)}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-1">
                  {pkg.category === "PLAYSTORE_UPLOAD"
                    ? "Setelah pembayaran lunas, Anda akan langsung diarahkan ke halaman unggah file AAB dan aset sesuai paket."
                    : "Setelah pembayaran lunas, Anda akan diarahkan ke WhatsApp Admin dengan rincian paket untuk aktivasi segera."}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="checkout-name" className="font-label-md text-xs font-bold text-carbon">
                  Nama Lengkap
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama lengkap atau nama usaha Anda"
                  className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="checkout-email" className="font-label-md text-xs font-bold text-carbon">
                  Email Aktif
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="nama@domain.com"
                  className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="checkout-phone" className="font-label-md text-xs font-bold text-carbon">
                  Nomor WhatsApp Aktif
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon"
                />
              </div>

              <RecaptchaWidget
                onTokenChange={setRecaptchaToken}
                resetSignal={captchaReset}
              />

              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl border border-error bg-error-container text-on-error-container text-sm font-semibold"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-md shadow-[3px_3px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors disabled:opacity-50"
              >
                <span>{submitting ? "Memproses Pembayaran..." : `Bayar ${formatRupiah(pkg.price)}`}</span>
                <IconArrowRight className="w-4 h-4" />
              </button>

              <p className="text-xs text-on-surface-variant flex items-center justify-center gap-1.5 pt-1">
                <IconShield className="w-4 h-4 text-primary shrink-0" />
                <span>Pembayaran aman melalui Midtrans (QRIS, Virtual Account, EWallet, Kartu)</span>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
