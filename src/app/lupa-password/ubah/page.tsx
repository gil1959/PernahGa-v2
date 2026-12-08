"use client";
import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { IconArrowRight, IconCheckCircle } from "@/components/Icons";

function UbahPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Password dan konfirmasi tidak cocok.");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }

    setLoading(true);
    setError("");
    setMsg("");

    try {
      const res = await fetch("/api/auth/reset-password/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setMsg("Password berhasil diperbarui. Silakan masuk menggunakan password baru Anda.");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Gagal mengubah password.";
      setError(message || "Gagal mengubah password.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
        <div className="max-w-md w-full bg-paper-white border border-carbon rounded-2xl p-8">
          <h1 className="font-headline-md text-headline-md mb-2 text-carbon">Tautan Tidak Valid</h1>
          <p className="text-sm text-on-surface-variant mb-6">
            Token reset password tidak ditemukan atau sudah kedaluwarsa.
          </p>
          <Link
            href="/lupa-password"
            className="min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors"
          >
            Minta Tautan Reset Baru
          </Link>
        </div>
      </main>
    );
  }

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
            Buat Password Baru
          </h1>
        </div>

        <div className="bg-paper-white border border-carbon rounded-2xl p-6 md:p-8">
          {msg ? (
            <div className="flex flex-col items-center gap-4 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-mint-pop/40 border border-carbon flex items-center justify-center text-carbon">
                <IconCheckCircle className="w-6 h-6" />
              </div>
              <h2 className="font-headline-sm text-headline-sm text-carbon">{msg}</h2>
              <Link
                href="/login"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors"
              >
                <span>Masuk ke Dashboard</span>
                <IconArrowRight className="w-4 h-4" />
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
                <label htmlFor="new-password" className="font-label-md text-label-sm text-carbon">
                  Password Baru
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Minimal 8 karakter"
                  className="min-h-[44px] w-full bg-surface-container-low border border-carbon/30 rounded-xl px-3.5 py-2.5 text-[16px] text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="confirm-password" className="font-label-md text-label-sm text-carbon">
                  Konfirmasi Password Baru
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => {
                    setConfirm(e.target.value);
                    setError("");
                  }}
                  placeholder="Ketik ulang password"
                  className="min-h-[44px] w-full bg-surface-container-low border border-carbon/30 rounded-xl px-3.5 py-2.5 text-[16px] text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="min-h-[46px] w-full py-2.5 rounded-xl border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-primary hover:border-primary transition-colors disabled:opacity-50 mt-2"
              >
                {loading ? "Menyimpan..." : "Simpan Password Baru"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default function UbahPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center font-label-md text-on-surface-variant">
          Memuat...
        </div>
      }
    >
      <UbahPasswordForm />
    </Suspense>
  );
}
