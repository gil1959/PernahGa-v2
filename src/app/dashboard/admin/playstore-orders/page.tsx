"use client";

import { useCallback, useEffect, useState } from "react";
import { formatRupiah } from "@/lib/sanitize";
import { IconArrowUpRight, IconClose, IconSmartphone } from "@/components/Icons";

type PlayStoreOrderRow = {
  id: string;
  orderCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  packageName: string;
  amount: number;
  paymentStatus: string;
  midtransPaymentType: string | null;
  paidAt: string | null;
  createdAt: string;
  packageInclusions: {
    includesIcon: boolean;
    includesFeatureGraphic: boolean;
    includesScreenshots: boolean;
    includesPrivacyPolicy: boolean;
    includesStoreListing: boolean;
  };
  submission: {
    id: string;
    appName: string;
    packageIdName: string | null;
    shortDescription: string;
    fullDescription: string;
    appCategory: string;
    supportEmail: string;
    supportWebsite: string | null;
    targetAudience: string | null;
    privacyPolicyUrl: string | null;
    designBrief: string | null;
    aabOriginalName: string;
    aabFileSize: number;
    iconFilePath: string | null;
    featureGraphicPath: string | null;
    screenshotsCount: number;
    status: string;
    adminNotes: string | null;
    playStoreUrl: string | null;
  } | null;
};

export default function AdminPlayStoreOrdersPage() {
  const [orders, setOrders] = useState<PlayStoreOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PlayStoreOrderRow | null>(null);
  const [statusVal, setStatusVal] = useState("SUBMITTED");
  const [adminNotes, setAdminNotes] = useState("");
  const [playStoreUrl, setPlayStoreUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/playstore-orders", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/playstore-orders", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data?.orders)) {
          setOrders(data.orders);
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

  const openDetail = (order: PlayStoreOrderRow) => {
    setSelected(order);
    setFeedback("");
    setStatusVal(order.submission?.status || "WAITING_ASSETS");
    setAdminNotes(order.submission?.adminNotes || "");
    setPlayStoreUrl(order.submission?.playStoreUrl || "");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected?.submission) return;
    setSaving(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/admin/playstore-orders/${selected.submission.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: statusVal,
          adminNotes,
          playStoreUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Gagal memperbarui status.");
      } else {
        setFeedback("Status pesanan dan catatan berhasil diperbarui.");
        await loadOrders();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6 border-b border-carbon/15 pb-5">
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Pesanan &amp; Aset Upload Play Store
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Pantau seluruh transaksi jasa publikasi Play Store, unduh file AAB dan aset visual klien,
          serta perbarui status peninjauan aplikasi.
        </p>
      </div>

      <div className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-on-surface-variant">Memuat data pesanan...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-carbon/20 bg-surface-container-low text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                  <th className="py-3 px-5">Order &amp; Klien</th>
                  <th className="py-3 px-5">Paket</th>
                  <th className="py-3 px-5">Aplikasi</th>
                  <th className="py-3 px-5">Pembayaran</th>
                  <th className="py-3 px-5">Status Rilis</th>
                  <th className="py-3 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-carbon/10 text-sm">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-surface-container-low/50">
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-carbon tabular-nums">{order.orderCode}</p>
                      <p className="text-xs text-carbon font-semibold">{order.customerName}</p>
                      <p className="text-xs text-on-surface-variant">
                        {order.customerEmail} · {order.customerPhone}
                      </p>
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-carbon">{order.packageName}</p>
                      <p className="text-xs text-on-surface-variant tabular-nums">
                        {formatRupiah(order.amount)}
                      </p>
                    </td>
                    <td className="py-3.5 px-5">
                      {order.submission ? (
                        <div>
                          <p className="font-semibold text-carbon">{order.submission.appName}</p>
                          <p className="text-xs text-on-surface-variant">
                            {order.submission.appCategory} · {order.submission.aabOriginalName}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-on-surface-variant">
                          Belum unggah berkas
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          order.paymentStatus === "PAID"
                            ? "bg-mint-pop/40 border-carbon/40 text-carbon"
                            : "bg-sunburst/40 border-carbon/30 text-carbon"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-wash border border-carbon/30 text-carbon">
                        {order.submission?.status || "WAITING_ASSETS"}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(order)}
                        className="min-h-[36px] px-3.5 py-1.5 rounded-xl border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-carbon hover:text-paper-white transition-colors"
                      >
                        Detail &amp; Aset
                      </button>
                    </td>
                  </tr>
                ))}

                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 px-6 text-center text-on-surface-variant">
                      Belum ada pesanan upload Google Play Store masuk.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl bg-paper-white border-2 border-carbon rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 bg-sky-wash border-b border-carbon flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <IconSmartphone className="w-5 h-5 text-carbon" />
                <div>
                  <h2 className="font-headline-sm text-lg text-carbon">
                    Detail Pesanan {selected.orderCode}
                  </h2>
                  <p className="text-xs text-on-primary-fixed/80">
                    {selected.customerName} · {selected.packageName} ({formatRupiah(selected.amount)})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup detail pesanan"
                className="w-9 h-9 rounded-lg border border-carbon bg-paper-white flex items-center justify-center"
              >
                <IconClose className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {/* Customer & Package Inclusions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-carbon/20 bg-surface-container-low text-sm space-y-1">
                  <p className="text-xs font-bold text-on-surface-variant uppercase">Informasi Pemesan</p>
                  <p className="font-bold text-carbon">{selected.customerName}</p>
                  <p className="text-xs text-on-surface-variant">{selected.customerEmail}</p>
                  <p className="text-xs text-on-surface-variant">{selected.customerPhone}</p>
                  <p className="text-xs text-carbon pt-1">
                    Pembayaran: <strong>{selected.paymentStatus}</strong>{" "}
                    {selected.midtransPaymentType ? `(${selected.midtransPaymentType})` : ""}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-carbon/20 bg-surface-container-low text-xs space-y-1">
                  <p className="font-bold text-on-surface-variant uppercase">Inklusi Paket Dibeli</p>
                  <p>Icon: <strong>{selected.packageInclusions.includesIcon ? "Dibuatkan Tim" : "Diunggah Klien"}</strong></p>
                  <p>Banner: <strong>{selected.packageInclusions.includesFeatureGraphic ? "Dibuatkan Tim" : "Diunggah Klien"}</strong></p>
                  <p>Screenshot: <strong>{selected.packageInclusions.includesScreenshots ? "Dibuatkan Tim" : "Diunggah Klien"}</strong></p>
                  <p>Privacy Policy: <strong>{selected.packageInclusions.includesPrivacyPolicy ? "Dibuatkan Tim" : "URL Klien"}</strong></p>
                </div>
              </div>

              {!selected.submission ? (
                <div className="p-5 rounded-xl border border-carbon/20 bg-sunburst/20 text-sm text-carbon">
                  Klien belum mengisi formulir unggah file AAB dan aset aplikasi untuk pesanan ini.
                </div>
              ) : (
                <>
                  <div className="p-4 rounded-xl border border-carbon/20 bg-paper-white space-y-2 text-sm">
                    <p className="text-xs font-bold text-on-surface-variant uppercase">
                      Metadata Aplikasi
                    </p>
                    <p><strong>Nama Aplikasi:</strong> {selected.submission.appName}</p>
                    {selected.submission.packageIdName && (
                      <p><strong>Package ID:</strong> {selected.submission.packageIdName}</p>
                    )}
                    <p><strong>Kategori:</strong> {selected.submission.appCategory}</p>
                    <p><strong>Email Dukungan:</strong> {selected.submission.supportEmail}</p>
                    {selected.submission.supportWebsite && (
                      <p><strong>Website:</strong> {selected.submission.supportWebsite}</p>
                    )}
                    {selected.submission.privacyPolicyUrl && (
                      <p>
                        <strong>Privacy Policy:</strong>{" "}
                        <a
                          href={selected.submission.privacyPolicyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline break-all"
                        >
                          {selected.submission.privacyPolicyUrl}
                        </a>
                      </p>
                    )}
                    <p><strong>Deskripsi Singkat:</strong> {selected.submission.shortDescription}</p>
                    <div>
                      <strong>Deskripsi Lengkap:</strong>
                      <p className="text-xs text-on-surface-variant whitespace-pre-wrap mt-1 bg-surface-container-low p-3 rounded-lg">
                        {selected.submission.fullDescription}
                      </p>
                    </div>
                    {selected.submission.designBrief && (
                      <div>
                        <strong>Brief Desain dari Klien:</strong>
                        <p className="text-xs text-on-surface-variant whitespace-pre-wrap mt-1 bg-mint-pop/15 p-3 rounded-lg">
                          {selected.submission.designBrief}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Download Assets */}
                  <div className="p-4 rounded-xl border border-carbon bg-surface-container-low space-y-3">
                    <p className="text-xs font-bold text-carbon uppercase">
                      Unduh Berkas AAB &amp; Aset Tersimpan
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`/api/admin/playstore-orders/${selected.submission.id}/file?kind=aab`}
                        className="min-h-[38px] px-4 py-1.5 rounded-full border border-carbon bg-carbon text-paper-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-primary hover:border-primary"
                      >
                        <span>Unduh File AAB ({(selected.submission.aabFileSize / (1024 * 1024)).toFixed(2)} MB)</span>
                        <IconArrowUpRight className="w-3.5 h-3.5" />
                      </a>

                      {selected.submission.iconFilePath && (
                        <a
                          href={`/api/admin/playstore-orders/${selected.submission.id}/file?kind=icon`}
                          className="min-h-[38px] px-4 py-1.5 rounded-full border border-carbon bg-paper-white text-carbon text-xs font-bold inline-flex items-center gap-1.5 hover:bg-soft-mist"
                        >
                          <span>Unduh Icon</span>
                          <IconArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {selected.submission.featureGraphicPath && (
                        <a
                          href={`/api/admin/playstore-orders/${selected.submission.id}/file?kind=featureGraphic`}
                          className="min-h-[38px] px-4 py-1.5 rounded-full border border-carbon bg-paper-white text-carbon text-xs font-bold inline-flex items-center gap-1.5 hover:bg-soft-mist"
                        >
                          <span>Unduh Banner Graphic</span>
                          <IconArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {Array.from({ length: selected.submission.screenshotsCount }).map((_, idx) => (
                        <a
                          key={idx}
                          href={`/api/admin/playstore-orders/${selected.submission!.id}/file?kind=screenshot_${idx}`}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-carbon bg-paper-white text-carbon text-xs font-bold inline-flex items-center gap-1.5 hover:bg-soft-mist"
                        >
                          <span>Screenshot #{idx + 1}</span>
                          <IconArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Update Operational Status */}
                  <form onSubmit={handleUpdate} className="space-y-3 pt-2 border-t border-carbon/15">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-carbon">Status Pengerjaan</label>
                        <select
                          value={statusVal}
                          onChange={(e) => setStatusVal(e.target.value)}
                          className="min-h-[40px] px-3 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                        >
                          <option value="SUBMITTED">SUBMITTED (Berkas Masuk)</option>
                          <option value="IN_REVIEW">IN_REVIEW (Sedang Ditinjau Google)</option>
                          <option value="REVISION_NEEDED">REVISION_NEEDED (Perlu Revisi)</option>
                          <option value="PUBLISHED">PUBLISHED (Sudah Tayang)</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-carbon">
                          Tautan Play Store Live (Opsional)
                        </label>
                        <input
                          type="url"
                          value={playStoreUrl}
                          onChange={(e) => setPlayStoreUrl(e.target.value)}
                          placeholder="https://play.google.com/store/apps/details?id=..."
                          className="min-h-[40px] px-3 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-carbon">Catatan Admin untuk Klien</label>
                      <textarea
                        rows={2}
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="Tuliskan progres peninjauan atau informasi revisi jika ada..."
                        className="px-3 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                      />
                    </div>

                    {feedback && (
                      <p className="text-xs font-bold text-primary">{feedback}</p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={saving}
                        className="min-h-[42px] px-6 py-2 rounded-xl bg-carbon text-paper-white text-sm font-bold hover:bg-primary disabled:opacity-50"
                      >
                        {saving ? "Menyimpan..." : "Simpan Status Pengerjaan"}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
