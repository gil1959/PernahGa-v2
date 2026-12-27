"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  IconArrowLeft,
  IconCamera,
  IconCheckCircle,
  IconLock,
  IconShield,
} from "@/components/Icons";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  business: {
    id: string;
    name: string;
    plan: string;
  } | null;
};

export default function UserSettings() {
  const router = useRouter();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // Basic profile state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Email change via SMTP OTP (to NEW email)
  const [newEmail, setNewEmail] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpCode, setEmailOtpCode] = useState("");
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [confirmingEmail, setConfirmingEmail] = useState(false);
  const [emailMsg, setEmailMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Password change via SMTP OTP (to account email)
  const [passOtpSent, setPassOtpSent] = useState(false);
  const [passOtpCode, setPassOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sendingPassOtp, setSendingPassOtp] = useState(false);
  const [confirmingPass, setConfirmingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/user/settings")
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = "/login";
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.user) {
          const u: UserProfile = data.user;
          setProfile(u);
          setName(u.name || "");
          setPhone(u.phone || "");
          setBusinessName(u.business?.name || "");
          setAvatarPreview(u.avatarUrl || null);
        }
      })
      .catch(() => null)
      .finally(() => setInitialLoading(false));
  }, []);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProfileMsg(null);
    const localUrl = URL.createObjectURL(file);
    setAvatarPreview(localUrl);
    setUploadingAvatar(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/user/settings/avatar", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah foto profil.");
      setAvatarPreview(data.avatarUrl);
      setProfile((prev) => (prev ? { ...prev, avatarUrl: data.avatarUrl } : prev));
      setProfileMsg({ type: "ok", text: "Foto profil berhasil diperbarui." });
      router.refresh();
    } catch (err) {
      setAvatarPreview(profile?.avatarUrl || null);
      setProfileMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengunggah foto profil.",
      });
    } finally {
      setUploadingAvatar(false);
      URL.revokeObjectURL(localUrl);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/user/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, businessName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui data.");
      setProfile(data.user);
      setProfileMsg({ type: "ok", text: "Profil akun dan nama bisnis berhasil diperbarui." });
      router.refresh();
    } catch (err) {
      setProfileMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal memperbarui data.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSendEmailOtp = async () => {
    setEmailMsg(null);
    if (!newEmail.trim()) {
      setEmailMsg({ type: "err", text: "Masukkan alamat email baru terlebih dahulu." });
      return;
    }
    setSendingEmailOtp(true);
    try {
      const res = await fetch("/api/user/settings/email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail: newEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim OTP.");
      setEmailOtpSent(true);
      setEmailMsg({ type: "ok", text: data.message });
    } catch (err) {
      setEmailMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengirim kode OTP.",
      });
    } finally {
      setSendingEmailOtp(false);
    }
  };

  const handleConfirmEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailMsg(null);
    setConfirmingEmail(true);
    try {
      const res = await fetch("/api/user/settings/email-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newEmail: newEmail.trim(),
          code: emailOtpCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verifikasi OTP gagal.");
      setProfile((prev) => (prev ? { ...prev, email: data.email } : prev));
      setNewEmail("");
      setEmailOtpCode("");
      setEmailOtpSent(false);
      setEmailMsg({ type: "ok", text: data.message });
      router.refresh();
    } catch (err) {
      setEmailMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal memperbarui email.",
      });
    } finally {
      setConfirmingEmail(false);
    }
  };

  const handleSendPasswordOtp = async () => {
    setPassMsg(null);
    setSendingPassOtp(true);
    try {
      const res = await fetch("/api/user/settings/password-otp", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim OTP.");
      setPassOtpSent(true);
      setPassMsg({ type: "ok", text: data.message });
    } catch (err) {
      setPassMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengirim kode OTP.",
      });
    } finally {
      setSendingPassOtp(false);
    }
  };

  const handleConfirmPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPassword.length < 8) {
      setPassMsg({ type: "err", text: "Password baru minimal 8 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassMsg({ type: "err", text: "Konfirmasi password tidak cocok." });
      return;
    }
    setConfirmingPass(true);
    try {
      const res = await fetch("/api/user/settings/password-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: passOtpCode.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengubah password.");
      setPassOtpCode("");
      setNewPassword("");
      setConfirmPassword("");
      setPassOtpSent(false);
      setPassMsg({ type: "ok", text: data.message });
    } catch (err) {
      setPassMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengubah password.",
      });
    } finally {
      setConfirmingPass(false);
    }
  };

  if (initialLoading) {
    return (
      <main className="p-6 lg:p-8 max-w-3xl mx-auto">
        <div className="h-64 rounded-2xl bg-paper-white border border-carbon/15 animate-pulse" />
      </main>
    );
  }

  return (
    <main className="p-6 lg:p-8 max-w-3xl mx-auto flex flex-col gap-7">
      <div>
        <Link
          href="/dashboard/user"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-3"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Ringkasan Bisnis
        </Link>
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Pengaturan Akun &amp; Bisnis
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Kelola foto profil, data akun, perubahan email, serta keamanan password dengan verifikasi OTP.
        </p>
      </div>

      {/* Section 1: Avatar & Basic Info */}
      <section className="bg-paper-white p-6 rounded-2xl border border-carbon/20 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-carbon/10">
          <div className="w-20 h-20 rounded-full border-2 border-carbon bg-sky-wash overflow-hidden flex items-center justify-center shrink-0">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Foto profil"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-headline-md text-2xl text-carbon">
                {(name || "U").slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex-1">
            <h2 className="font-headline-sm text-lg text-carbon">Foto Profil</h2>
            <p className="text-xs text-on-surface-variant mt-0.5 mb-3">
              Format JPG, PNG, atau WebP maksimal 5 MB.
            </p>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => avatarInputRef.current?.click()}
              className="min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-carbon bg-surface-container-low text-carbon font-label-md text-xs font-bold hover:bg-soft-mist transition-colors disabled:opacity-50"
            >
              <IconCamera className="w-4 h-4" />
              <span>{uploadingAvatar ? "Mengunggah..." : "Ubah Foto Profil"}</span>
            </button>
          </div>
        </div>

        {profileMsg && (
          <div
            role={profileMsg.type === "err" ? "alert" : "status"}
            className={`p-3.5 rounded-xl border text-sm font-semibold ${
              profileMsg.type === "err"
                ? "bg-error-container text-on-error-container border-error"
                : "bg-mint-pop/25 text-carbon border-carbon"
            }`}
          >
            {profileMsg.text}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="set-name" className="font-label-md text-label-sm font-bold text-carbon">
                Nama Lengkap
              </label>
              <input
                id="set-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[15px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
                placeholder="Nama lengkap"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="set-phone" className="font-label-md text-label-sm font-bold text-carbon">
                Nomor HP / WhatsApp
              </label>
              <input
                id="set-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[15px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
                placeholder="0812xxxxxxxx"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="set-business" className="font-label-md text-label-sm font-bold text-carbon">
              Nama Bisnis
            </label>
            <input
              id="set-business"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[15px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
              placeholder="Nama usaha atau brand Anda"
            />
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={savingProfile}
              className="min-h-[44px] px-6 py-2.5 bg-carbon text-paper-white font-label-md text-sm font-bold rounded-full hover:bg-primary transition-colors disabled:opacity-50"
            >
              {savingProfile ? "Menyimpan..." : "Simpan Perubahan Profil"}
            </button>
          </div>
        </form>
      </section>

      {/* Section 2: Change Email via SMTP OTP */}
      <section className="bg-paper-white p-6 rounded-2xl border border-carbon/20 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-headline-sm text-lg text-carbon flex items-center gap-2">
              <IconShield className="w-5 h-5 text-primary" />
              <span>Ubah Alamat Email</span>
            </h2>
            <p className="text-xs text-on-surface-variant mt-1">
              Email aktif saat ini:{" "}
              <span className="font-bold text-carbon">{profile?.email}</span>. Perubahan
              email membutuhkan kode OTP yang dikirim ke alamat email baru Anda.
            </p>
          </div>
        </div>

        {emailMsg && (
          <div
            role={emailMsg.type === "err" ? "alert" : "status"}
            className={`p-3.5 rounded-xl border text-sm font-semibold ${
              emailMsg.type === "err"
                ? "bg-error-container text-on-error-container border-error"
                : "bg-mint-pop/25 text-carbon border-carbon"
            }`}
          >
            {emailMsg.text}
          </div>
        )}

        <form onSubmit={handleConfirmEmail} className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Masukkan alamat email baru"
              className="flex-1 min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[15px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <button
              type="button"
              disabled={sendingEmailOtp}
              onClick={handleSendEmailOtp}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-carbon bg-sky-wash text-carbon font-label-md text-xs font-bold hover:bg-sky-wash/80 transition-colors disabled:opacity-50 shrink-0"
            >
              {sendingEmailOtp
                ? "Mengirim OTP..."
                : emailOtpSent
                ? "Kirim Ulang OTP"
                : "Kirim OTP ke Email Baru"}
            </button>
          </div>

          {emailOtpSent && (
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={emailOtpCode}
                onChange={(e) => setEmailOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Masukkan 6 digit kode OTP"
                className="flex-1 min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-paper-white text-[15px] font-mono tracking-widest text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <button
                type="submit"
                disabled={confirmingEmail}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-carbon text-paper-white font-label-md text-xs font-bold hover:bg-primary transition-colors disabled:opacity-50 shrink-0"
              >
                {confirmingEmail ? "Memverifikasi..." : "Verifikasi & Simpan Email"}
              </button>
            </div>
          )}
        </form>
      </section>

      {/* Section 3: Change Password via SMTP OTP */}
      <section className="bg-paper-white p-6 rounded-2xl border border-carbon/20 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline-sm text-lg text-carbon flex items-center gap-2">
              <IconLock className="w-5 h-5 text-primary" />
              <span>Ubah Password Akun</span>
            </h2>
            <p className="text-xs text-on-surface-variant mt-1">
              Kode OTP keamanan akan dikirim ke email akun Anda ({profile?.email}) sebelum password baru disimpan.
            </p>
          </div>
          <button
            type="button"
            disabled={sendingPassOtp}
            onClick={handleSendPasswordOtp}
            className="min-h-[42px] px-5 py-2 rounded-xl border border-carbon bg-sunburst/55 text-carbon font-label-md text-xs font-bold hover:bg-sunburst/80 transition-colors disabled:opacity-50 shrink-0 self-start sm:self-auto"
          >
            {sendingPassOtp
              ? "Mengirim OTP..."
              : passOtpSent
              ? "Kirim Ulang OTP"
              : "Kirim Kode OTP"}
          </button>
        </div>

        {passMsg && (
          <div
            role={passMsg.type === "err" ? "alert" : "status"}
            className={`p-3.5 rounded-xl border text-sm font-semibold ${
              passMsg.type === "err"
                ? "bg-error-container text-on-error-container border-error"
                : "bg-mint-pop/25 text-carbon border-carbon"
            }`}
          >
            {passMsg.text}
          </div>
        )}

        {passOtpSent && (
          <form onSubmit={handleConfirmPassword} className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col gap-1.5">
              <label className="font-label-md text-xs font-bold text-carbon">
                Kode OTP Email (6 Digit)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={passOtpCode}
                onChange={(e) => setPassOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-paper-white text-[15px] font-mono tracking-widest text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-label-md text-xs font-bold text-carbon">
                  Password Baru (Minimal 8 Karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Password baru"
                  className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[15px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-label-md text-xs font-bold text-carbon">
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[15px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={confirmingPass}
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-carbon text-paper-white font-label-md text-sm font-bold hover:bg-primary transition-colors disabled:opacity-50"
              >
                <IconCheckCircle className="w-4 h-4" />
                <span>{confirmingPass ? "Menyimpan..." : "Simpan Password Baru"}</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
