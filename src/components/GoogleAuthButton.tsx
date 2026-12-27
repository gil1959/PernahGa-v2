"use client";

import { useEffect, useState } from "react";

type GoogleAuthButtonProps = {
  mode: "login" | "register";
};

export function getGoogleAuthErrorMessage(errorCode: string | null): string {
  switch (errorCode) {
    case "google_disabled":
      return "Login dengan Google sedang tidak aktif. Silakan gunakan email dan password.";
    case "google_cancelled":
      return "Proses masuk dengan Google dibatalkan.";
    case "google_state_invalid":
      return "Sesi verifikasi Google kedaluwarsa. Silakan coba lagi.";
    case "google_token_failed":
      return "Gagal memverifikasi akun Google Anda. Periksa kembali kredensial OAuth atau coba lagi.";
    case "google_email_unverified":
      return "Email akun Google Anda belum terverifikasi.";
    case "google_failed":
      return "Terjadi kesalahan saat menghubungi Google. Silakan coba kembali.";
    default:
      return "";
  }
}

export default function GoogleAuthButton({ mode }: GoogleAuthButtonProps) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/public/config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.googleAuthEnabled) {
          setEnabled(true);
        }
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, []);

  if (!enabled) return null;

  const label = mode === "register" ? "Daftar dengan Google" : "Masuk dengan Google";

  return (
    <div className="mb-5">
      <a
        href={`/api/auth/google?mode=${mode}`}
        className="min-h-[46px] w-full px-4 py-2.5 rounded-xl border border-carbon bg-paper-white text-carbon font-label-md text-sm font-bold inline-flex items-center justify-center gap-3 hover:bg-soft-mist transition-colors shadow-[2px_2px_0px_#000000] active:translate-x-[1px] active:translate-y-[1px]"
      >
        <img
          src="/icons/google-logo.svg"
          alt="Google"
          className="w-5 h-5 shrink-0"
        />
        <span>{label}</span>
      </a>

      <div className="relative my-5 flex items-center">
        <div className="flex-1 border-t border-carbon/20" />
        <span className="px-3 text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
          atau
        </span>
        <div className="flex-1 border-t border-carbon/20" />
      </div>
    </div>
  );
}
