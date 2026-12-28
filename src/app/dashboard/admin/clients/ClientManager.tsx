"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconClose } from "@/components/Icons";

type UserData = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  emailVerified: boolean;
  business?: {
    id: string;
    name: string;
    plan: string;
    businessLicense: string | null;
    waCsUnlocked?: boolean;
    igContentUnlocked?: boolean;
    customWebUnlocked?: boolean;
    waCredits?: number;
    waCreditsMax?: number;
    igCredits?: number;
    igCreditsMax?: number;
  } | null;
};

export default function ClientManager({ initialUsers }: { initialUsers: UserData[] }) {
  const [users, setUsers] = useState<UserData[]>(initialUsers);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [modalMode, setModalMode] = useState<"VIEW" | "EDIT" | "DELETE" | null>(null);
  const [actionError, setActionError] = useState("");

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    businessName: "",
    role: "",
    plan: "",
    emailVerified: false,
    waCsUnlocked: false,
    igContentUnlocked: false,
    customWebUnlocked: false,
    waCredits: "0",
    igCredits: "0",
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const closeModal = () => {
    setSelectedUser(null);
    setModalMode(null);
    setActionError("");
  };

  useEffect(() => {
    if (!modalMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedUser(null);
        setModalMode(null);
        setActionError("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalMode]);

  const openModal = (user: UserData, mode: "VIEW" | "EDIT" | "DELETE") => {
    setSelectedUser(user);
    setModalMode(mode);
    setActionError("");
    if (mode === "EDIT") {
      setEditForm({
        name: user.name,
        email: user.email,
        password: "",
        phone: user.phone || "",
        businessName: user.business?.name || "",
        role: user.role,
        plan: user.business?.plan || "FREE",
        emailVerified: user.emailVerified,
        waCsUnlocked: Boolean(user.business?.waCsUnlocked),
        igContentUnlocked: Boolean(user.business?.igContentUnlocked),
        customWebUnlocked: Boolean(user.business?.customWebUnlocked),
        waCredits: String(user.business?.waCredits ?? 0),
        igCredits: String(user.business?.igCredits ?? 0),
      });
    }
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    setLoading(true);
    setActionError("");
    try {
      const res = await fetch(`/api/admin/clients/${selectedUser.id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(users.filter((u) => u.id !== selectedUser.id));
        closeModal();
      } else {
        setActionError("Gagal menghapus akun pengguna.");
      }
    } catch {
      setActionError("Terjadi kesalahan jaringan saat menghapus pengguna.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setLoading(true);
    setActionError("");
    try {
      const res = await fetch(`/api/admin/clients/${selectedUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editForm,
          waCredits: Number(editForm.waCredits) || 0,
          igCredits: Number(editForm.igCredits) || 0,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers(users.map((u) => (u.id === updated.id ? updated : u)));
        closeModal();
        router.refresh();
      } else {
        setActionError("Gagal memperbarui data pengguna.");
      }
    } catch {
      setActionError("Terjadi kesalahan jaringan saat menyimpan perubahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-carbon/15 flex items-center justify-between">
        <h2 className="font-headline-sm text-headline-sm text-carbon">Daftar Klien &amp; User</h2>
        <span className="text-xs font-bold text-on-surface-variant tabular-nums">
          {users.length} akun
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-carbon/20 bg-surface-container-low text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              <th className="py-3 px-5">Nama Pengguna</th>
              <th className="py-3 px-5">Nama Bisnis</th>
              <th className="py-3 px-5">Email</th>
              <th className="py-3 px-5">Status</th>
              <th className="py-3 px-5">Role</th>
              <th className="py-3 px-5">Paket &amp; Kredit</th>
              <th className="py-3 px-5">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-carbon/10 text-sm">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-surface-container-low/50">
                <td className="py-3.5 px-5 font-semibold text-carbon">{u.name}</td>
                <td className="py-3.5 px-5 text-on-surface">{u.business?.name || "-"}</td>
                <td className="py-3.5 px-5 text-on-surface-variant">{u.email}</td>
                <td className="py-3.5 px-5">
                  {u.emailVerified ? (
                    <span className="px-2.5 py-0.5 bg-mint-pop/35 text-carbon border border-carbon/30 text-xs rounded-full font-bold">
                      Verified
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 bg-error-container text-on-error-container border border-error/40 text-xs rounded-full font-bold">
                      Unverified
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-5 font-bold text-xs text-carbon">{u.role}</td>
                <td className="py-3.5 px-5">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-wash border border-carbon/30 text-xs font-bold text-carbon">
                    {u.business?.plan || "FREE"}
                  </span>
                  <p className="text-[11px] text-on-surface-variant mt-1 tabular-nums">
                    WA: {u.business?.waCredits ?? 0} · IG: {u.business?.igCredits ?? 0}
                  </p>
                </td>
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openModal(u, "VIEW")}
                      className="min-h-[34px] px-3 py-1 bg-sky-wash text-carbon border border-carbon/30 text-xs font-bold rounded-lg hover:border-carbon transition-colors"
                    >
                      Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal(u, "EDIT")}
                      className="min-h-[34px] px-3 py-1 bg-sunburst/60 text-carbon border border-carbon/30 text-xs font-bold rounded-lg hover:border-carbon transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal(u, "DELETE")}
                      className="min-h-[34px] px-3 py-1 bg-error-container text-on-error-container border border-error/40 text-xs font-bold rounded-lg hover:bg-error hover:text-on-error transition-colors"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 px-5 text-center text-on-surface-variant">
                  Belum ada data klien.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalMode && selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-carbon/50 flex items-center justify-center p-4"
        >
          <div className="bg-paper-white border border-carbon p-6 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {actionError && (
              <div role="alert" className="mb-4 p-3 bg-error-container text-on-error-container border border-error rounded-xl text-sm font-semibold">
                {actionError}
              </div>
            )}

            {modalMode === "VIEW" && (
              <>
                <div className="flex items-center justify-between border-b border-carbon/15 pb-3 mb-4">
                  <h3 className="font-headline-sm text-headline-sm text-carbon">Detail Pengguna</h3>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-soft-mist"
                    aria-label="Tutup modal"
                  >
                    <IconClose className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-col gap-2 text-sm text-on-surface">
                  <p><strong>Nama:</strong> {selectedUser.name}</p>
                  <p><strong>Email:</strong> {selectedUser.email}</p>
                  <p><strong>Telepon:</strong> {selectedUser.phone || "-"}</p>
                  <p><strong>Role:</strong> {selectedUser.role}</p>
                  <p><strong>Status:</strong> {selectedUser.emailVerified ? "Verified" : "Unverified"}</p>
                  <hr className="my-2 border-carbon/15" />
                  <p><strong>Nama Bisnis:</strong> {selectedUser.business?.name || "-"}</p>
                  <p><strong>Paket:</strong> {selectedUser.business?.plan || "FREE"}</p>
                  <p>
                    <strong>Kredit AI:</strong> WA {selectedUser.business?.waCredits ?? 0} · IG{" "}
                    {selectedUser.business?.igCredits ?? 0}
                  </p>
                  <p>
                    <strong>Akses Sidebar:</strong>{" "}
                    {[
                      selectedUser.business?.waCsUnlocked ? "WA CS" : null,
                      selectedUser.business?.igContentUnlocked ? "IG Content" : null,
                      selectedUser.business?.customWebUnlocked ? "Website" : null,
                    ]
                      .filter(Boolean)
                      .join(", ") || "Belum ada modul aktif"}
                  </p>
                  <div>
                    <strong>Dokumen Izin Bisnis:</strong>
                    <div className="mt-1.5">
                      {selectedUser.business?.businessLicense ? (
                        <Link
                          href={selectedUser.business.businessLicense}
                          target="_blank"
                          className="inline-flex items-center px-4 py-2 bg-mint-pop border border-carbon rounded-lg font-bold text-carbon hover:bg-mint-pop/80"
                        >
                          Lihat / Unduh Dokumen
                        </Link>
                      ) : (
                        <span className="text-on-surface-variant">Tidak ada dokumen diunggah</span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="mt-6 w-full min-h-[42px] py-2 bg-carbon text-paper-white font-bold rounded-xl hover:bg-primary transition-colors"
                >
                  Tutup
                </button>
              </>
            )}

            {modalMode === "DELETE" && (
              <>
                <div className="flex items-center justify-between border-b border-carbon/15 pb-3 mb-4">
                  <h3 className="font-headline-sm text-headline-sm text-error">Hapus Pengguna</h3>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-soft-mist"
                    aria-label="Tutup modal"
                  >
                    <IconClose className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-on-surface">
                  Yakin ingin menghapus akun <strong>{selectedUser.name} ({selectedUser.email})</strong>? Seluruh data bisnis terkait akan ikut terhapus secara permanen.
                </p>
                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 min-h-[42px] py-2 bg-paper-white text-carbon border border-carbon font-bold rounded-xl hover:bg-soft-mist"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={loading}
                    className="flex-1 min-h-[42px] py-2 bg-error text-on-error border border-carbon font-bold rounded-xl hover:opacity-90 disabled:opacity-50"
                  >
                    {loading ? "Menghapus..." : "Ya, Hapus Akun"}
                  </button>
                </div>
              </>
            )}

            {modalMode === "EDIT" && (
              <form onSubmit={handleEdit} className="flex flex-col gap-3.5 text-sm">
                <div className="flex items-center justify-between border-b border-carbon/15 pb-3 mb-1">
                  <h3 className="font-headline-sm text-headline-sm text-carbon">Edit Pengguna</h3>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-soft-mist"
                    aria-label="Tutup modal"
                  >
                    <IconClose className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="edit-name" className="font-bold text-carbon">Nama Lengkap</label>
                  <input
                    id="edit-name"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="min-h-[42px] px-3 py-2 border border-carbon rounded-xl bg-surface-container-low"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="edit-email" className="font-bold text-carbon">Email User</label>
                  <input
                    id="edit-email"
                    required
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="min-h-[42px] px-3 py-2 border border-carbon rounded-xl bg-surface-container-low"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="edit-password" className="font-bold text-carbon">Ganti Password (Opsional)</label>
                  <input
                    id="edit-password"
                    type="password"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    placeholder="Kosongkan jika tidak mengubah password"
                    className="min-h-[42px] px-3 py-2 border border-carbon rounded-xl bg-surface-container-low"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="edit-phone" className="font-bold text-carbon">No WhatsApp</label>
                  <input
                    id="edit-phone"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="min-h-[42px] px-3 py-2 border border-carbon rounded-xl bg-surface-container-low"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="edit-biz" className="font-bold text-carbon">Nama Bisnis</label>
                  <input
                    id="edit-biz"
                    required
                    value={editForm.businessName}
                    onChange={(e) => setEditForm({ ...editForm, businessName: e.target.value })}
                    className="min-h-[42px] px-3 py-2 border border-carbon rounded-xl bg-surface-container-low"
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    id="emailVerified"
                    checked={editForm.emailVerified}
                    onChange={(e) => setEditForm({ ...editForm, emailVerified: e.target.checked })}
                    className="w-5 h-5 accent-primary"
                  />
                  <label htmlFor="emailVerified" className="font-bold text-carbon cursor-pointer">
                    Status Terverifikasi (Email)
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-role" className="font-bold text-carbon">Role</label>
                    <select
                      id="edit-role"
                      value={editForm.role}
                      onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                      className="min-h-[42px] px-3 py-2 border border-carbon rounded-xl bg-surface-container-low"
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-plan" className="font-bold text-carbon">Paket</label>
                    <select
                      id="edit-plan"
                      value={editForm.plan}
                      onChange={(e) => setEditForm({ ...editForm, plan: e.target.value })}
                      className="min-h-[42px] px-3 py-2 border border-carbon rounded-xl bg-surface-container-low"
                    >
                      <option value="FREE">FREE</option>
                      <option value="STARTER">STARTER</option>
                      <option value="PRO">PRO</option>
                      <option value="ENTERPRISE">ENTERPRISE</option>
                    </select>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-carbon/25 bg-sky-wash/30 space-y-3 mt-1">
                  <p className="text-xs font-bold text-carbon uppercase">
                    Kontrol Akses Sidebar &amp; Kredit AI User
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.waCsUnlocked}
                        onChange={(e) =>
                          setEditForm({ ...editForm, waCsUnlocked: e.target.checked })
                        }
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Buka WA CS</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.igContentUnlocked}
                        onChange={(e) =>
                          setEditForm({ ...editForm, igContentUnlocked: e.target.checked })
                        }
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Buka IG Content</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-carbon cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.customWebUnlocked}
                        onChange={(e) =>
                          setEditForm({ ...editForm, customWebUnlocked: e.target.checked })
                        }
                        className="w-4 h-4 accent-primary"
                      />
                      <span>Buka Website</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-carbon">Kredit WA AI</label>
                      <input
                        type="number"
                        min={0}
                        value={editForm.waCredits}
                        onChange={(e) => setEditForm({ ...editForm, waCredits: e.target.value })}
                        className="min-h-[40px] px-3 py-1.5 border border-carbon rounded-xl bg-paper-white font-bold"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-carbon">Kredit IG/FB AI</label>
                      <input
                        type="number"
                        min={0}
                        value={editForm.igCredits}
                        onChange={(e) => setEditForm({ ...editForm, igCredits: e.target.value })}
                        className="min-h-[40px] px-3 py-1.5 border border-carbon rounded-xl bg-paper-white font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 min-h-[42px] py-2 bg-paper-white text-carbon border border-carbon font-bold rounded-xl hover:bg-soft-mist"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 min-h-[42px] py-2 bg-sunburst text-carbon border border-carbon font-bold rounded-xl hover:bg-sunburst/80 disabled:opacity-50"
                  >
                    {loading ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
