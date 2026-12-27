"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconCheckCircle,
  IconLock,
  IconSmartphone,
  IconUpload,
} from "@/components/Icons";
import WelcomeOrderModal from "@/components/WelcomeOrderModal";

type UserPlayStoreOrder = {
  id: string;
  orderCode: string;
  accessToken: string;
  packageName: string;
  amount: number;
  paidAt: string | null;
  createdAt: string;
  status: string;
  statusLabel: string;
  statusShortLabel: string;
  statusToneClass: string;
  canEdit: boolean;
  editUrl: string;
  submission: {
    id: string;
    appName: string;
    packageIdName: string | null;
    appCategory: string;
    aabOriginalName: string;
    playStoreUrl: string | null;
    adminNotes: string | null;
    updatedAt: string;
  } | null;
};

function formatDateId(dateStr?: string | null) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function UserPlayStoreUploadsPage() {
  const [orders, setOrders] = useState<UserPlayStoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/user/playstore-orders")
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = "/login";
          return null;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal memuat data.");
        return data;
      })
      .then((data) => {
        if (data?.orders) setOrders(data.orders);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <Suspense fallback={null}>
        <WelcomeOrderModal />
      </Suspense>

      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-carbon/15 pb-5">
        <div>
          <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
            Upload Aplikasi Play Store
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Pantau status pemeriksaan berkas, tinjauan Google Play, revisi aset, dan tautan aplikasi yang sudah tayang.
          </p>
        </div>
        <Link
          href="/layanan/upload-playstore"
          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors self-start sm:self-auto"
        >
          <span>Pesan Layanan Baru</span>
          <IconArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-error-container text-on-error-container border border-error text-sm font-semibold"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-paper-white border border-carbon/15 animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-8 flex flex-col items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-wash border border-carbon flex items-center justify-center text-carbon">
            <IconSmartphone className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-headline-sm text-headline-sm text-carbon mb-1">
              Belum Ada Pesanan Upload Aplikasi
            </h2>
            <p className="font-body-sm text-sm text-on-surface-variant max-w-[58ch]">
              Publikasikan aplikasi Android Anda ke Google Play Store dengan proses cepat tanpa Closed Testing maupun Internal Testing.
            </p>
          </div>
          <Link
            href="/layanan/upload-playstore"
            className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-carbon text-paper-white font-label-md text-sm font-bold hover:bg-primary transition-colors"
          >
            <span>Lihat Paket Upload Play Store</span>
            <IconArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-paper-white border border-carbon/20 rounded-2xl p-6 flex flex-col gap-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-xs font-mono font-bold text-on-surface-variant">
                      {order.orderCode}
                    </span>
                    <span className="text-xs text-on-surface-variant">•</span>
                    <span className="text-xs font-semibold text-on-surface-variant">
                      {order.packageName}
                    </span>
                    {order.paidAt && (
                      <>
                        <span className="text-xs text-on-surface-variant">•</span>
                        <span className="text-xs text-on-surface-variant">
                          {formatDateId(order.paidAt)}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-headline-sm text-xl text-carbon">
                    {order.submission?.appName || "Belum Mengisi Formulir Aplikasi"}
                  </h2>
                  {order.submission?.packageIdName && (
                    <p className="text-xs font-mono text-on-surface-variant mt-0.5">
                      {order.submission.packageIdName}
                    </p>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold shrink-0 ${order.statusToneClass}`}
                >
                  {order.status === "PUBLISHED" && (
                    <IconCheckCircle className="w-3.5 h-3.5" />
                  )}
                  <span>{order.statusLabel}</span>
                </span>
              </div>

              {order.submission && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-surface-container-low border border-carbon/10 text-xs">
                  <div>
                    <span className="text-on-surface-variant block">Kategori</span>
                    <span className="font-bold text-carbon">
                      {order.submission.appCategory}
                    </span>
                  </div>
                  <div>
                    <span className="text-on-surface-variant block">Berkas AAB</span>
                    <span className="font-bold text-carbon break-all">
                      {order.submission.aabOriginalName}
                    </span>
                  </div>
                  <div>
                    <span className="text-on-surface-variant block">Terakhir Diperbarui</span>
                    <span className="font-bold text-carbon">
                      {formatDateId(order.submission.updatedAt)}
                    </span>
                  </div>
                </div>
              )}

              {order.submission?.adminNotes && (
                <div className="p-4 rounded-xl bg-sunburst/25 border border-carbon/30 text-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-carbon mb-1">
                    Catatan Tim Publikasi
                  </p>
                  <p className="text-carbon/90 whitespace-pre-line leading-relaxed">
                    {order.submission.adminNotes}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-carbon/10">
                <div className="flex flex-wrap items-center gap-3">
                  {order.canEdit ? (
                    <Link
                      href={order.editUrl}
                      className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-full bg-carbon text-paper-white font-label-md text-xs font-bold hover:bg-primary transition-colors"
                    >
                      <IconUpload className="w-4 h-4" />
                      <span>
                        {order.submission
                          ? "Edit Berkas & Aset"
                          : "Lengkapi Berkas & Aset"}
                      </span>
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-soft-mist border border-carbon/20 text-xs font-semibold text-on-surface-variant">
                      <IconLock className="w-3.5 h-3.5" />
                      <span>Berkas terkunci selama proses publikasi</span>
                    </span>
                  )}

                  {order.submission?.playStoreUrl && (
                    <a
                      href={order.submission.playStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-full bg-mint-pop border border-carbon text-carbon font-label-md text-xs font-bold hover:bg-mint-pop/80 transition-colors"
                    >
                      <span>Buka di Google Play Store</span>
                      <IconArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </div>

                <span className="text-xs text-on-surface-variant">
                  {order.canEdit
                    ? "Anda masih dapat mengubah berkas sebelum masuk tahap tinjauan Google Play."
                    : "Hubungi tim jika memerlukan pembaruan rilis."}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
