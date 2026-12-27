"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  IconArrowUpRight,
  IconCheck,
  IconCheckCircle,
  IconClose,
  IconLock,
  IconMessageSquare,
  IconShield,
} from "@/components/Icons";

type OrderStatusData = {
  orderCode: string;
  packageName: string;
  category: string;
  paymentStatus: string;
  customerEmail?: string;
  autoAccountCreated?: boolean;
  defaultPassword?: string | null;
  whatsappUrl?: string | null;
};

export default function WelcomeOrderModal() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const orderCode =
    searchParams.get("welcomeOrder") || searchParams.get("submitted") || "";
  const token = searchParams.get("token") || "";
  const isSubmittedFlow = Boolean(searchParams.get("submitted"));

  const [orderData, setOrderData] = useState<OrderStatusData | null>(null);
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!orderCode || !token) return;
    let cancelled = false;

    fetch(
      `/api/payments/status/${encodeURIComponent(orderCode)}?token=${encodeURIComponent(token)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || data.paymentStatus !== "PAID") return;
        setOrderData(data);
        setVisible(true);
      })
      .catch(() => null);

    return () => {
      cancelled = true;
    };
  }, [orderCode, token]);

  const handleClose = () => {
    setVisible(false);
    router.replace(pathname);
  };

  const handleCopyPassword = async () => {
    if (!orderData?.defaultPassword) return;
    try {
      await navigator.clipboard.writeText(orderData.defaultPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!visible || !orderData) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-carbon/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-order-title"
    >
      <div className="relative w-full max-w-lg bg-paper-white border-2 border-carbon rounded-[28px] p-6 sm:p-7 shadow-[0_24px_60px_rgba(14,15,18,0.28)] max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 w-10 h-10 rounded-full border border-carbon/20 flex items-center justify-center text-carbon hover:bg-soft-mist transition-colors"
          aria-label="Tutup jendela"
        >
          <IconClose className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint-pop border border-carbon text-xs font-bold text-carbon mb-4">
          <IconCheckCircle className="w-4 h-4" />
          <span>{isSubmittedFlow ? "Berkas Aplikasi Diterima" : "Pembayaran Terkonfirmasi"}</span>
        </div>

        <h2
          id="welcome-order-title"
          className="font-headline-md text-[26px] text-carbon leading-tight mb-2 pr-8"
        >
          {isSubmittedFlow
            ? "Pesanan & Berkas Anda Sedang Diproses"
            : `Paket ${orderData.packageName} Telah Aktif`}
        </h2>

        <p className="font-body-sm text-sm text-on-surface-variant mb-5 leading-relaxed">
          Kode pesanan{" "}
          <span className="font-bold text-carbon">{orderData.orderCode}</span> telah
          tercatat pada akun Anda. Silakan hubungi tim kami melalui WhatsApp untuk
          koordinasi layanan lebih lanjut.
        </p>

        {orderData.autoAccountCreated && orderData.defaultPassword && (
          <div className="mb-5 p-4 rounded-2xl bg-sunburst/35 border border-carbon">
            <div className="flex items-center gap-2 text-carbon font-bold text-sm mb-2">
              <IconLock className="w-4 h-4 shrink-0" />
              <span>Akun Anda Dibuat Otomatis</span>
            </div>
            <p className="text-xs text-carbon/85 leading-relaxed mb-3">
              Sistem telah membuatkan akun otomatis agar Anda dapat memantau status
              pesanan kapan saja. Segera ubah password bawaan ini di menu Pengaturan
              Akun demi keamanan.
            </p>
            <div className="bg-paper-white border border-carbon/30 rounded-xl p-3 flex flex-col gap-2">
              {orderData.customerEmail && (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-on-surface-variant">Email Login</span>
                  <span className="font-bold text-carbon break-all">
                    {orderData.customerEmail}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-on-surface-variant">Password Bawaan</span>
                <div className="flex items-center gap-2">
                  <code className="px-2 py-0.5 rounded-md bg-soft-mist border border-carbon/20 font-mono text-sm font-bold text-carbon">
                    {orderData.defaultPassword}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    className="px-2.5 py-1 rounded-lg bg-carbon text-paper-white text-[11px] font-bold hover:bg-primary transition-colors inline-flex items-center gap-1"
                  >
                    {copied ? (
                      <>
                        <IconCheck className="w-3.5 h-3.5" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <span>Salin</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-carbon">
              <IconShield className="w-3.5 h-3.5 shrink-0" />
              <span>Ganti password segera melalui Pengaturan Akun dengan verifikasi OTP email.</span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          {orderData.whatsappUrl && (
            <a
              href={orderData.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-mint-pop border border-carbon text-carbon font-label-md text-sm font-bold hover:bg-mint-pop/80 transition-colors"
            >
              <IconMessageSquare className="w-4 h-4" />
              <span>Hubungi Tim via WhatsApp</span>
              <IconArrowUpRight className="w-4 h-4" />
            </a>
          )}
          <Link
            href="/dashboard/user/settings"
            onClick={() => setVisible(false)}
            className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-carbon text-paper-white font-label-md text-sm font-bold hover:bg-primary transition-colors"
          >
            <IconLock className="w-4 h-4" />
            <span>Ganti Password</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
