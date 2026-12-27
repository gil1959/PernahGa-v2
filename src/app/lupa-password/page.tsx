"use client";
import { useState } from "react";
import Link from "next/link";
import { IconArrowLeft, IconCheckCircle, IconSend } from "@/components/Icons";
import RecaptchaWidget from "@/components/RecaptchaWidget";

export default function LupaPasswordPage() {
  const [email, setEmail] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, recaptchaToken }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal mengirim tautan reset password.");
        setCaptchaReset((n) => n + 1);
      } else {
        setSent(true);
      }
    } catch {
      setError("Terjadi kesalahan jaringan. Periksa koneksi Anda lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-sky-wash/50 flex flex-col items-center justify-center px-margin-sm py-space-xl">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-full bg-mint-pop border border-carbon overflow-hidden flex items-center justify-center">
              <img src="/logo.png" alt="Logo PernahGa" className="w-full h-full object-cover" />
            </div>
            <span className="font-headline-md text-headline-md tracking-tight text-carbon font-extrabold">
              PernahGa
            </span>
          </Link>
          <h1 className="font-headline-lg text-headline-lg-mobile text-carbon uppercase tracking-tight">
            Lupa Password
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
            Masukkan email terdaftar untuk menerima tautan pengaturan ulang password.
          </p>
        </div>

        <div className="bg-paper-white border border-carbon rounded-2xl p-6 md:p-8">
          {sent ? (
            <div className="flex flex-col items-center gap-4 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-mint-pop/40 border border-carbon flex items-center justify-center text-carbon">
                <IconCheckCircle className="w-6 h-6" />
              </div>
              <h2 className="font-headline-sm text-headline-sm text-carbon">Email Terkirim</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Periksa kotak masuk atau folder spam email <strong>{email}</strong>. Tautan berlaku selama 30 menit.
              </p>
              <Link
                href="/login"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary hover:border-primary transition-colors"
              >
                <IconArrowLeft className="w-4 h-4" />
                Kembali ke Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-error-container text-on-error-container rounded-xl border border-error text-sm font-medium"
                >
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reset-email" className="font-label-md text-label-sm text-carbon">
                  Email Bisnis
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="nama@bisnisanda.com"
                  className="min-h-[44px] w-full bg-surface-container-low border border-carbon/30 rounded-xl px-3.5 py-2.5 text-[16px] text-carbon placeholder:text-on-surface-variant/70 focus:outline-none focus:bg-paper-white focus:border-secondary"
                  required
                />
              </div>

              <RecaptchaWidget
                onTokenChange={setRecaptchaToken}
                resetSignal={captchaReset}
              />

              <button
                type="submit"
                disabled={loading}
                className="min-h-[46px] w-full py-2.5 rounded-xl border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-primary hover:border-primary transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                <IconSend className="w-4 h-4" />
                <span>{loading ? "Mengirim..." : "Kirim Tautan Reset"}</span>
              </button>

              <div className="text-center pt-1">
                <Link href="/login" className="font-label-sm text-label-sm text-primary font-bold hover:underline">
                  Kembali ke halaman Masuk
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
