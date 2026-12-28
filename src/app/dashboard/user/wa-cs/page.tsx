"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BusinessOnboardingModal from "@/components/BusinessOnboardingModal";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheckCircle,
  IconLock,
  IconMessageSquare,
  IconSend,
  IconShield,
  IconSliders,
  IconZap,
} from "@/components/Icons";

type WaCsState = {
  unlocked: boolean;
  businessId: string;
  businessName: string;
  plan: string;
  onboardingCompleted: boolean;
  waCredits: number;
  waCreditsMax: number;
  enablePaymentGuidance: boolean;
  useSopStrict: boolean;
  documentsCount: number;
  whatsappConfig: {
    phoneNumber: string | null;
    status: string;
    autoReply: boolean;
    messageCount: number;
  };
  hermesReady: boolean;
  hermesModel: string;
  waGatewayConfigured: boolean;
  gatewayQr: {
    status: string;
    qrDataUrl: string | null;
    note: string;
  };
};

type ChatMsg = {
  role: "user" | "assistant";
  content: string;
  meta?: string;
};

export default function UserWaCsPage() {
  const [state, setState] = useState<WaCsState | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState("");
  const [autoReply, setAutoReply] = useState(true);
  const [paymentGuidance, setPaymentGuidance] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState("");

  // Direct Live AI Chat Sandbox
  const [chatHistory, setChatHistory] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Halo! Saya asisten AI khusus workspace bisnis Anda. Silakan ketik pertanyaan pelanggan untuk menguji respons berdasarkan SOP dan data bisnis Anda.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const loadState = useCallback(async (triggerOnboardingIfNew = false) => {
    try {
      const res = await fetch("/api/user/wa-cs", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setState(data);
        setPhoneNumber(data.whatsappConfig?.phoneNumber || "");
        setAutoReply(data.whatsappConfig?.autoReply !== false);
        setPaymentGuidance(Boolean(data.enablePaymentGuidance));
        if (triggerOnboardingIfNew && data.unlocked && !data.onboardingCompleted) {
          setOnboardingOpen(true);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/user/wa-cs", { cache: "no-store" })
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
        setPhoneNumber(data.whatsappConfig?.phoneNumber || "");
        setAutoReply(data.whatsappConfig?.autoReply !== false);
        setPaymentGuidance(Boolean(data.enablePaymentGuidance));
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

  const handleSaveWaSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigMsg("");
    try {
      const res = await fetch("/api/user/wa-cs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber,
          autoReply,
          enablePaymentGuidance: paymentGuidance,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setConfigMsg(data.message || "Pengaturan tersimpan.");
        await loadState(false);
      } else {
        setConfigMsg(data.error || "Gagal menyimpan.");
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;

    const nextHistory: ChatMsg[] = [...chatHistory, { role: "user", content: trimmed }];
    setChatHistory(nextHistory);
    setChatInput("");
    setChatLoading(true);
    setChatError("");

    try {
      const res = await fetch("/api/user/wa-cs/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setChatError(data.error || "Gagal membalas pesan.");
      } else {
        setChatHistory((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            meta:
              data.mode === "LIVE_HERMES"
                ? `${data.modelUsed} · -${data.creditDeducted} kredit`
                : "Mode Siap Konek Hermes (0 kredit)",
          },
        ]);
        if (typeof data.remainingWaCredits === "number") {
          setState((prev) =>
            prev ? { ...prev, waCredits: data.remainingWaCredits } : prev
          );
        }
      }
    } catch {
      setChatError("Terjadi kesalahan jaringan saat menghubungi AI.");
    } finally {
      setChatLoading(false);
    }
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
            <span className="w-11 h-11 rounded-xl bg-sunburst/50 border border-carbon flex items-center justify-center text-carbon">
              <IconLock className="w-5 h-5" />
            </span>
            <span className="px-3 py-1 rounded-full bg-soft-mist border border-carbon/30 text-xs font-bold text-carbon">
              Fitur Terkunci
            </span>
          </div>
          <h1 className="font-headline-md text-2xl text-carbon">
            WhatsApp AI CS Belum Aktif pada Paket Anda
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Aktifkan paket yang mencakup <strong>WhatsApp AI CS</strong> untuk membuka fitur scan
            barcode WhatsApp, workspace SOP terenkripsi, panduan closing hingga pembayaran, dan
            uji coba chat langsung bersama AI.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/#harga"
              className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-carbon text-paper-white font-bold text-sm hover:bg-primary transition-colors"
            >
              <span>Pilih Paket Layanan</span>
              <IconArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const creditPct =
    state.waCreditsMax > 0
      ? Math.min(100, Math.round((state.waCredits / state.waCreditsMax) * 100))
      : 0;

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <BusinessOnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onSaved={() => void loadState(false)}
        contextHint="wa"
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-carbon/15 pb-5">
        <div>
          <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
            WhatsApp AI CS
          </h1>
          <p className="font-body-sm text-sm text-on-surface-variant mt-1">
            Workspace terisolasi <strong>{state.businessName}</strong> · Hubungkan WhatsApp lewat
            scan barcode, atur SOP bisnis, dan uji balasan AI secara langsung.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnboardingOpen(true)}
          className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-full border border-carbon bg-sunburst/55 text-carbon font-label-md text-xs font-bold hover:bg-sunburst transition-colors self-start sm:self-auto"
        >
          <IconSliders className="w-4 h-4" />
          <span>Data Bisnis, SOP &amp; Kunci Workspace ({state.documentsCount} Dok)</span>
        </button>
      </div>

      {/* Credit & Workspace Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-on-surface-variant">
              Sisa Kredit Chat WA AI
            </span>
            <IconZap className="w-4 h-4 text-primary" />
          </div>
          <p className="text-3xl font-extrabold text-carbon tabular-nums">
            {state.waCredits.toLocaleString("id-ID")}{" "}
            <span className="text-xs font-semibold text-on-surface-variant">
              / {state.waCreditsMax.toLocaleString("id-ID")}
            </span>
          </p>
          <div className="h-2 rounded-full bg-soft-mist overflow-hidden border border-carbon/15">
            <div className="h-full bg-mint-pop" style={{ width: `${creditPct}%` }} />
          </div>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-on-surface-variant">
              Status Engine Hermes AI
            </span>
            <IconShield className="w-4 h-4 text-primary" />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full border border-carbon ${
                state.hermesReady ? "bg-mint-pop" : "bg-sunburst"
              }`}
            />
            <span className="font-bold text-sm text-carbon">
              {state.hermesReady ? "Terhubung & Aktif" : "Siap Konek (Menunggu Token AI)"}
            </span>
          </div>
          <p className="text-xs text-on-surface-variant truncate">Model: {state.hermesModel}</p>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-on-surface-variant">
              Isolasi Workspace
            </span>
            <IconLock className="w-4 h-4 text-primary" />
          </div>
          <p className="font-bold text-sm text-carbon flex items-center gap-1.5">
            <IconCheckCircle className="w-4 h-4 text-primary shrink-0" />
            <span>Terenkripsi AES-256 &amp; Terkunci</span>
          </p>
          <p className="text-xs text-on-surface-variant font-mono truncate">
            ID: {state.businessId}
          </p>
        </div>
      </div>

      {/* Main Grid: QR Connection & Config + Live AI Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Barcode Pairing & Settings */}
        <section className="lg:col-span-5 bg-paper-white border border-carbon/20 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-carbon/15 pb-3">
            <h2 className="font-headline-sm text-lg text-carbon">
              Scan Barcode Koneksi WhatsApp
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full border border-carbon text-[11px] font-bold ${
                state.gatewayQr.status === "CONNECTED" ? "bg-mint-pop" : "bg-sunburst/60"
              }`}
            >
              {state.gatewayQr.status === "CONNECTED" ? "Terhubung" : "Belum Terhubung"}
            </span>
          </div>

          <div className="p-5 rounded-2xl border-2 border-dashed border-carbon/35 bg-surface-container-low flex flex-col items-center text-center gap-3">
            {state.gatewayQr.qrDataUrl ? (
              <img
                src={state.gatewayQr.qrDataUrl}
                alt="QR Barcode Koneksi WhatsApp"
                className="w-48 h-48 rounded-xl border border-carbon bg-paper-white p-2 object-contain"
              />
            ) : (
              <div className="w-44 h-44 rounded-2xl border border-carbon/25 bg-paper-white flex flex-col items-center justify-center p-4 gap-2">
                <IconMessageSquare className="w-9 h-9 text-primary" />
                <span className="text-xs font-bold text-carbon">QR Pairing WhatsApp</span>
                <span className="text-[11px] text-on-surface-variant">
                  Buka WhatsApp &gt; Perangkat Tertaut &gt; Tautkan Perangkat
                </span>
              </div>
            )}
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {state.gatewayQr.note}
            </p>
            <button
              type="button"
              onClick={() => void loadState(false)}
              className="min-h-[38px] px-4 py-1.5 rounded-full border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-soft-mist"
            >
              Muat Ulang Barcode QR
            </button>
          </div>

          <form onSubmit={handleSaveWaSettings} className="space-y-4 pt-2 border-t border-carbon/15">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-carbon">Nomor WhatsApp Bisnis</label>
              <input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="62812xxxxxxxx"
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-carbon cursor-pointer">
              <input
                type="checkbox"
                checked={autoReply}
                onChange={(e) => setAutoReply(e.target.checked)}
                className="w-4 h-4 accent-primary mt-0.5"
              />
              <span>
                <strong>Aktifkan Auto Reply 24 Jam</strong> — AI membalas otomatis berdasarkan
                workspace bisnis Anda.
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-carbon cursor-pointer">
              <input
                type="checkbox"
                checked={paymentGuidance}
                onChange={(e) => setPaymentGuidance(e.target.checked)}
                className="w-4 h-4 accent-primary mt-0.5"
              />
              <span>
                <strong>Fitur Khusus: Arahkan Sampai Pembayaran</strong> — AI memandu pembeli
                hingga tahap transaksi &amp; konfirmasi pembayaran.
              </span>
            </label>

            {configMsg && <p className="text-xs font-bold text-primary">{configMsg}</p>}

            <button
              type="submit"
              disabled={savingConfig}
              className="min-h-[42px] w-full rounded-full bg-carbon text-paper-white font-bold text-xs hover:bg-primary transition-colors disabled:opacity-50"
            >
              {savingConfig ? "Menyimpan..." : "Simpan Pengaturan WhatsApp"}
            </button>
          </form>
        </section>

        {/* Right: Direct Chat with Isolated AI Agent */}
        <section className="lg:col-span-7 bg-paper-white border border-carbon/20 rounded-2xl flex flex-col h-[620px] overflow-hidden">
          <div className="px-5 py-4 bg-sky-wash/60 border-b border-carbon/20 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline-sm text-base text-carbon">
                Uji Chat Langsung dengan AI Agent Anda
              </h2>
              <p className="text-xs text-on-surface-variant">
                Simulasikan percakapan pembeli — AI membaca SOP &amp; dokumen khusus workspace ini.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-paper-white border border-carbon text-[11px] font-bold text-carbon shrink-0">
              {state.waCredits} kredit
            </span>
          </div>

          <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-surface-container-low/50">
            {chatHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed border ${
                    msg.role === "user"
                      ? "bg-carbon text-paper-white border-carbon"
                      : "bg-paper-white text-carbon border-carbon/25"
                  }`}
                >
                  {msg.content}
                </div>
                {msg.meta && (
                  <span className="text-[10px] text-on-surface-variant mt-1 px-1">
                    {msg.meta}
                  </span>
                )}
              </div>
            ))}
            {chatLoading && (
              <div className="text-xs text-on-surface-variant italic">
                Asisten AI sedang mengetik balasan...
              </div>
            )}
          </div>

          {chatError && (
            <div className="px-4 py-2 bg-error-container text-on-error-container text-xs font-semibold border-t border-error">
              {chatError}
            </div>
          )}

          <form
            onSubmit={handleSendChat}
            className="p-3.5 bg-paper-white border-t border-carbon/15 flex items-center gap-2.5"
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ketik pertanyaan calon pembeli, misal: Kak produk ini ready & cara bayarnya gimana?"
              className="flex-1 min-h-[44px] px-4 py-2 rounded-full border border-carbon bg-surface-container-low focus:bg-paper-white text-sm"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="min-h-[44px] px-5 py-2 rounded-full bg-carbon text-paper-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-primary transition-colors disabled:opacity-50 shrink-0"
            >
              <IconSend className="w-4 h-4" />
              <span>Kirim</span>
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
