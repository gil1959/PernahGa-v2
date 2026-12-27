"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatRupiah } from "@/lib/sanitize";
import { getPlayStoreStatusMeta, PLAYSTORE_STATUS_META } from "@/lib/playstore-status";
import {
  IconArrowUpRight,
  IconCamera,
  IconClose,
  IconSmartphone,
  IconTrash,
} from "@/components/Icons";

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

type PublishedAppRow = {
  id: string;
  name: string;
  category: string | null;
  logoUrl: string;
  playStoreUrl: string;
  sortOrder: number;
  isActive: boolean;
};

const EMPTY_APP_FORM = {
  name: "",
  category: "",
  logoUrl: "",
  playStoreUrl: "",
  sortOrder: "0",
  isActive: true,
};

export default function AdminPlayStoreOrdersPage() {
  const [activeTab, setActiveTab] = useState<"orders" | "partners">("orders");

  // Orders tab state
  const [orders, setOrders] = useState<PlayStoreOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PlayStoreOrderRow | null>(null);
  const [statusVal, setStatusVal] = useState("SUBMITTED");
  const [adminNotes, setAdminNotes] = useState("");
  const [playStoreUrl, setPlayStoreUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  // Published Apps / Partners CRUD state
  const [partners, setPartners] = useState<PublishedAppRow[]>([]);
  const [partnersLoading, setPartnersLoading] = useState(true);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [partnerForm, setPartnerForm] = useState(EMPTY_APP_FORM);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savingPartner, setSavingPartner] = useState(false);
  const [partnerError, setPartnerError] = useState("");
  const [partnerNotice, setPartnerNotice] = useState("");
  const logoInputRef = useRef<HTMLInputElement | null>(null);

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

  const loadPartners = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/published-apps", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.apps)) {
        setPartners(data.apps);
      }
    } finally {
      setPartnersLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
    void loadPartners();
  }, [loadOrders, loadPartners]);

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
        setFeedback("Status publikasi dan catatan berhasil diperbarui.");
        await loadOrders();
      }
    } finally {
      setSaving(false);
    }
  };

  const openCreatePartner = () => {
    setEditingPartnerId(null);
    setPartnerError("");
    setPartnerForm(EMPTY_APP_FORM);
    setPartnerModalOpen(true);
  };

  const openEditPartner = (app: PublishedAppRow) => {
    setEditingPartnerId(app.id);
    setPartnerError("");
    setPartnerForm({
      name: app.name,
      category: app.category || "",
      logoUrl: app.logoUrl,
      playStoreUrl: app.playStoreUrl,
      sortOrder: String(app.sortOrder),
      isActive: app.isActive,
    });
    setPartnerModalOpen(true);
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPartnerError("");
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/published-apps/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah logo.");
      setPartnerForm((prev) => ({ ...prev, logoUrl: data.url }));
    } catch (err) {
      setPartnerError(err instanceof Error ? err.message : "Gagal mengunggah logo.");
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  };

  const handleSavePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerError("");
    setPartnerNotice("");

    if (!partnerForm.logoUrl) {
      setPartnerError("Unggah logo aplikasi terlebih dahulu.");
      return;
    }

    setSavingPartner(true);
    try {
      const url = editingPartnerId
        ? `/api/admin/published-apps/${editingPartnerId}`
        : "/api/admin/published-apps";
      const method = editingPartnerId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: partnerForm.name,
          category: partnerForm.category,
          logoUrl: partnerForm.logoUrl,
          playStoreUrl: partnerForm.playStoreUrl,
          sortOrder: Number(partnerForm.sortOrder) || 0,
          isActive: partnerForm.isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPartnerError(data.error || "Gagal menyimpan data aplikasi.");
      } else {
        setPartnerModalOpen(false);
        setPartnerNotice(
          editingPartnerId
            ? "Data aplikasi mitra berhasil diperbarui."
            : "Aplikasi mitra baru berhasil ditambahkan."
        );
        await loadPartners();
      }
    } catch {
      setPartnerError("Terjadi kesalahan jaringan.");
    } finally {
      setSavingPartner(false);
    }
  };

  const handleDeletePartner = async (app: PublishedAppRow) => {
    if (!window.confirm(`Hapus "${app.name}" dari daftar portofolio aplikasi?`)) return;
    setPartnerNotice("");
    const res = await fetch(`/api/admin/published-apps/${app.id}`, { method: "DELETE" });
    if (res.ok) {
      setPartnerNotice(`"${app.name}" telah dihapus.`);
      await loadPartners();
    }
  };

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-carbon/15 pb-5">
        <div>
          <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
            Upload Play Store &amp; Mitra Aplikasi
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Kelola pesanan publikasi aplikasi klien, pembaruan status rilis, serta portofolio
            aplikasi mitra yang tampil di halaman layanan Play Store.
          </p>
        </div>
        {activeTab === "partners" && (
          <button
            type="button"
            onClick={openCreatePartner}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-xs font-bold hover:bg-primary transition-colors self-start sm:self-auto"
          >
            + Tambah Aplikasi Mitra
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`min-h-[40px] px-5 py-2 rounded-full border border-carbon text-xs font-bold transition-colors ${
            activeTab === "orders"
              ? "bg-carbon text-paper-white"
              : "bg-paper-white text-on-surface-variant hover:text-carbon"
          }`}
        >
          Pesanan Publikasi ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("partners")}
          className={`min-h-[40px] px-5 py-2 rounded-full border border-carbon text-xs font-bold transition-colors ${
            activeTab === "partners"
              ? "bg-carbon text-paper-white"
              : "bg-paper-white text-on-surface-variant hover:text-carbon"
          }`}
        >
          Portofolio Aplikasi &amp; Mitra ({partners.length})
        </button>
      </div>

      {activeTab === "orders" ? (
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
                    <th className="py-3 px-5">Status Publikasi</th>
                    <th className="py-3 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-carbon/10 text-sm">
                  {orders.map((order) => {
                    const statusMeta = getPlayStoreStatusMeta(order.submission?.status);
                    return (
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
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusMeta.toneClass}`}
                          >
                            {statusMeta.shortLabel}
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
                    );
                  })}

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
      ) : (
        <div className="space-y-4">
          {partnerNotice && (
            <div
              role="status"
              className="p-3.5 rounded-xl border border-carbon bg-mint-pop/25 text-carbon text-sm font-semibold"
            >
              {partnerNotice}
            </div>
          )}

          {partnersLoading ? (
            <div className="p-8 bg-paper-white border border-carbon/20 rounded-2xl text-sm text-on-surface-variant">
              Memuat portofolio aplikasi...
            </div>
          ) : partners.length === 0 ? (
            <div className="p-8 bg-paper-white border border-carbon/20 rounded-2xl text-center space-y-3">
              <p className="text-sm text-on-surface-variant">
                Belum ada aplikasi mitra yang ditambahkan. Klik tombol Tambah Aplikasi Mitra untuk
                menampilkannya di halaman layanan Play Store.
              </p>
              <button
                type="button"
                onClick={openCreatePartner}
                className="min-h-[40px] px-5 py-2 rounded-full bg-carbon text-paper-white text-xs font-bold hover:bg-primary"
              >
                + Tambah Aplikasi Mitra Pertama
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {partners.map((app) => (
                <div
                  key={app.id}
                  className="bg-paper-white border border-carbon/20 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-16 h-16 rounded-2xl border border-carbon/30 bg-surface-container-low overflow-hidden shrink-0">
                      <img
                        src={app.logoUrl}
                        alt={app.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-headline-sm text-base text-carbon truncate">
                          {app.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            app.isActive
                              ? "bg-mint-pop/50 text-carbon border border-carbon/30"
                              : "bg-soft-mist text-on-surface-variant"
                          }`}
                        >
                          {app.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>
                      {app.category && (
                        <p className="text-xs text-on-surface-variant mt-0.5">{app.category}</p>
                      )}
                      <a
                        href={app.playStoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline mt-2 break-all"
                      >
                        <span>Buka Tautan Aplikasi</span>
                        <IconArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-carbon/10">
                    <span className="text-[11px] text-on-surface-variant">
                      Urutan #{app.sortOrder}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditPartner(app)}
                        className="min-h-[34px] px-3.5 py-1 rounded-xl border border-carbon bg-paper-white text-xs font-bold text-carbon hover:bg-carbon hover:text-paper-white transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeletePartner(app)}
                        aria-label={`Hapus ${app.name}`}
                        className="min-h-[34px] w-9 rounded-xl border border-error/40 bg-error-container/50 text-on-error-container flex items-center justify-center hover:bg-error hover:text-paper-white transition-colors"
                      >
                        <IconTrash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Order Detail Modal */}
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
                  <p>Icon: <strong>{selected.packageInclusions.includesIcon ? "Dibuatkan Tim" : "Wajib (Klien)"}</strong></p>
                  <p>Banner: <strong>{selected.packageInclusions.includesFeatureGraphic ? "Dibuatkan Tim" : "Wajib (Klien)"}</strong></p>
                  <p>Screenshot: <strong>{selected.packageInclusions.includesScreenshots ? "Dibuatkan Tim" : "Wajib (Klien)"}</strong></p>
                  <p>Privacy Policy: <strong>{selected.packageInclusions.includesPrivacyPolicy ? "Dibuatkan Tim" : "Wajib (URL)"}</strong></p>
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
                        <label className="text-xs font-bold text-carbon">Status Publikasi</label>
                        <select
                          value={statusVal}
                          onChange={(e) => setStatusVal(e.target.value)}
                          className="min-h-[40px] px-3 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                        >
                          <option value="SUBMITTED">
                            {PLAYSTORE_STATUS_META.SUBMITTED.label} (Klien dapat edit)
                          </option>
                          <option value="REVISION_NEEDED">
                            {PLAYSTORE_STATUS_META.REVISION_NEEDED.label} (Klien dapat edit)
                          </option>
                          <option value="IN_REVIEW">
                            {PLAYSTORE_STATUS_META.IN_REVIEW.label} (Terkunci)
                          </option>
                          <option value="PUBLISHED">
                            {PLAYSTORE_STATUS_META.PUBLISHED.label} (Terkunci)
                          </option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-carbon">
                          Tautan Play Store Live (Tampil di Dashboard Klien)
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
                      <label className="text-xs font-bold text-carbon">Catatan Tim untuk Klien</label>
                      <textarea
                        rows={2}
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="Tuliskan progres peninjauan atau informasi perbaikan berkas jika ada..."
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
                        {saving ? "Menyimpan..." : "Simpan Status Publikasi"}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Partner App CRUD Modal */}
      {partnerModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-paper-white border-2 border-carbon rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 bg-sky-wash border-b border-carbon flex items-center justify-between">
              <h2 className="font-headline-sm text-lg text-carbon">
                {editingPartnerId ? "Edit Aplikasi Mitra" : "Tambah Aplikasi Mitra"}
              </h2>
              <button
                type="button"
                onClick={() => setPartnerModalOpen(false)}
                className="w-9 h-9 rounded-lg border border-carbon bg-paper-white flex items-center justify-center"
                aria-label="Tutup modal mitra"
              >
                <IconClose className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePartner} className="p-6 overflow-y-auto space-y-4">
              {/* Logo Upload + Live Preview */}
              <div className="p-4 rounded-xl border border-carbon/25 bg-surface-container-low space-y-3">
                <label className="text-xs font-bold text-carbon block">Logo Aplikasi *</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl border-2 border-carbon bg-paper-white overflow-hidden flex items-center justify-center shrink-0">
                    {partnerForm.logoUrl ? (
                      <img
                        src={partnerForm.logoUrl}
                        alt="Pratinjau logo aplikasi"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <IconSmartphone className="w-7 h-7 text-on-surface-variant" />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp"
                      onChange={handleUploadLogo}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingLogo}
                      onClick={() => logoInputRef.current?.click()}
                      className="min-h-[38px] px-4 py-1.5 rounded-full border border-carbon bg-paper-white text-xs font-bold text-carbon inline-flex items-center gap-1.5 hover:bg-soft-mist disabled:opacity-50"
                    >
                      <IconCamera className="w-3.5 h-3.5" />
                      <span>
                        {uploadingLogo
                          ? "Mengunggah..."
                          : partnerForm.logoUrl
                          ? "Ganti Logo"
                          : "Unggah Logo"}
                      </span>
                    </button>
                    {partnerForm.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setPartnerForm((p) => ({ ...p, logoUrl: "" }))}
                        className="min-h-[38px] px-3 py-1.5 rounded-full border border-error bg-error-container text-on-error-container text-xs font-bold inline-flex items-center gap-1"
                      >
                        <IconTrash className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-carbon">Nama Aplikasi *</label>
                <input
                  type="text"
                  required
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Contoh: Nusantara POS"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Kategori (Opsional)</label>
                  <input
                    type="text"
                    value={partnerForm.category}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, category: e.target.value }))}
                    placeholder="Contoh: Bisnis / Belanja"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-carbon">Urutan Tampil</label>
                  <input
                    type="number"
                    value={partnerForm.sortOrder}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, sortOrder: e.target.value }))}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-carbon">
                  Tautan Google Play Store / Aplikasi *
                </label>
                <input
                  type="url"
                  required
                  value={partnerForm.playStoreUrl}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, playStoreUrl: e.target.value }))}
                  placeholder="https://play.google.com/store/apps/details?id=..."
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                <input
                  type="checkbox"
                  checked={partnerForm.isActive}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className="w-4 h-4 accent-primary"
                />
                <span>Tampilkan di halaman publik Upload Play Store</span>
              </label>

              {partnerError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl border border-error bg-error-container text-on-error-container text-xs font-semibold"
                >
                  {partnerError}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPartnerModalOpen(false)}
                  className="min-h-[42px] px-5 py-2 rounded-xl border border-carbon bg-paper-white text-carbon text-sm font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingPartner}
                  className="min-h-[42px] px-6 py-2 rounded-xl bg-carbon text-paper-white text-sm font-bold hover:bg-primary disabled:opacity-50"
                >
                  {savingPartner ? "Menyimpan..." : "Simpan Aplikasi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
