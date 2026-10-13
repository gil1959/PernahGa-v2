"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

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
  } | null;
};

export default function ClientManager({ initialUsers }: { initialUsers: UserData[] }) {
  const [users, setUsers] = useState<UserData[]>(initialUsers);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [modalMode, setModalMode] = useState<"VIEW" | "EDIT" | "DELETE" | null>(null);
  
  // For Edit
  const [editForm, setEditForm] = useState({
    name: "", email: "", password: "", phone: "", businessName: "", role: "", plan: "", emailVerified: false
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const openModal = (user: UserData, mode: "VIEW" | "EDIT" | "DELETE") => {
    setSelectedUser(user);
    setModalMode(mode);
    if (mode === "EDIT") {
      setEditForm({
        name: user.name,
        email: user.email,
        password: "", // Jangan tampilkan password lama
        phone: user.phone || "",
        businessName: user.business?.name || "",
        role: user.role,
        plan: user.business?.plan || "FREE",
        emailVerified: user.emailVerified
      });
    }
  };

  const closeModal = () => {
    setSelectedUser(null);
    setModalMode(null);
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/clients/${selectedUser.id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== selectedUser.id));
        closeModal();
      } else {
        alert("Gagal menghapus user.");
      }
    } catch (e) {
      alert("Error menghapus user.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/clients/${selectedUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm)
      });
      if (res.ok) {
        const updated = await res.json();
        // Update local state
        setUsers(users.map(u => u.id === updated.id ? updated : u));
        closeModal();
        router.refresh();
      } else {
        alert("Gagal update user.");
      }
    } catch (e) {
      alert("Error update user.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-paper-white border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000]">
      <h2 className="text-xl font-bold mb-4 border-b border-carbon pb-2">Semua Klien / User</h2>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-carbon text-sm">
            <th className="py-2">Nama Pengguna</th>
            <th className="py-2">Nama Bisnis</th>
            <th className="py-2">Email</th>
            <th className="py-2">Status</th>
            <th className="py-2">Role</th>
            <th className="py-2">Paket</th>
            <th className="py-2">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} className="border-b border-carbon/20 text-sm">
              <td className="py-3 font-semibold">{u.name}</td>
              <td className="py-3">{u.business?.name || '-'}</td>
              <td className="py-3">{u.email}</td>
              <td className="py-3">
                {u.emailVerified ? 
                  <span className="px-2 py-1 bg-green-200 text-green-800 text-xs rounded-full font-bold">Verified</span> : 
                  <span className="px-2 py-1 bg-red-200 text-red-800 text-xs rounded-full font-bold">Unverified</span>
                }
              </td>
              <td className="py-3 font-bold">{u.role}</td>
              <td className="py-3 font-bold text-mint-pop">{u.business?.plan || 'FREE'}</td>
              <td className="py-3 flex gap-2">
                <button onClick={() => openModal(u, "VIEW")} className="px-3 py-1 bg-sky-wash text-carbon border border-carbon text-xs font-bold rounded-lg hover:brightness-95 shadow-[2px_2px_0px_#000000]">Detail</button>
                <button onClick={() => openModal(u, "EDIT")} className="px-3 py-1 bg-sunburst text-carbon border border-carbon text-xs font-bold rounded-lg hover:brightness-95 shadow-[2px_2px_0px_#000000]">Edit</button>
                <button onClick={() => openModal(u, "DELETE")} className="px-3 py-1 bg-red-500 text-white border border-carbon text-xs font-bold rounded-lg hover:brightness-95 shadow-[2px_2px_0px_#000000]">Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modals */}
      {modalMode && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-paper-white border border-carbon p-6 rounded-2xl w-full max-w-lg shadow-[8px_8px_0px_#000000] max-h-[90vh] overflow-y-auto">
            
            {modalMode === "VIEW" && selectedUser && (
              <>
                <h3 className="font-bold text-xl mb-4 border-b border-carbon pb-2">Detail Pengguna</h3>
                <div className="flex flex-col gap-2 text-sm">
                  <p><strong>Nama:</strong> {selectedUser.name}</p>
                  <p><strong>Email:</strong> {selectedUser.email}</p>
                  <p><strong>Phone:</strong> {selectedUser.phone || '-'}</p>
                  <p><strong>Role:</strong> {selectedUser.role}</p>
                  <p>
                    <strong>Status:</strong> {selectedUser.emailVerified ? 'Verified' : 'Unverified'}
                  </p>
                  <hr className="my-2 border-carbon/20" />
                  <p><strong>Nama Bisnis:</strong> {selectedUser.business?.name || '-'}</p>
                  <p><strong>Plan Paket:</strong> {selectedUser.business?.plan || 'FREE'}</p>
                  <div>
                    <strong>Dokumen Izin Bisnis:</strong><br/>
                    {selectedUser.business?.businessLicense ? (
                      <Link href={selectedUser.business.businessLicense} target="_blank" className="inline-block mt-2 px-4 py-2 bg-mint-pop border border-carbon rounded font-bold hover:brightness-95">Lihat / Download File</Link>
                    ) : (
                      <span className="text-gray-500 italic mt-1 inline-block">Tidak ada dokumen diunggah</span>
                    )}
                  </div>
                </div>
                <button onClick={closeModal} className="mt-6 w-full py-2 bg-carbon text-paper-white font-bold rounded-lg shadow-[2px_2px_0px_#000000]">Tutup</button>
              </>
            )}

            {modalMode === "DELETE" && selectedUser && (
              <>
                <h3 className="font-bold text-xl mb-4 text-red-600">Hapus Pengguna</h3>
                <p>Yakin ingin menghapus <strong>{selectedUser.name} ({selectedUser.email})</strong>? Semua data bisnis terkait akan ikut terhapus.</p>
                <div className="flex gap-4 mt-6">
                  <button onClick={closeModal} className="flex-1 py-2 bg-paper-white text-carbon border border-carbon font-bold rounded-lg shadow-[2px_2px_0px_#000000]">Batal</button>
                  <button onClick={handleDelete} disabled={loading} className="flex-1 py-2 bg-red-500 text-white border border-carbon font-bold rounded-lg shadow-[2px_2px_0px_#000000]">
                    {loading ? "Menghapus..." : "Ya, Hapus"}
                  </button>
                </div>
              </>
            )}

            {modalMode === "EDIT" && selectedUser && (
              <form onSubmit={handleEdit} className="flex flex-col gap-3 text-sm">
                <h3 className="font-bold text-xl mb-4 border-b border-carbon pb-2">Edit Pengguna</h3>
                
                <label className="font-bold">Nama Lengkap</label>
                <input required value={editForm.name} onChange={e=>setEditForm({...editForm, name: e.target.value})} className="px-3 py-2 border border-carbon rounded bg-surface-container-low" />

                <label className="font-bold">Email User</label>
                <input required type="email" value={editForm.email} onChange={e=>setEditForm({...editForm, email: e.target.value})} className="px-3 py-2 border border-carbon rounded bg-surface-container-low" />

                <label className="font-bold">Ganti Password (Opsional)</label>
                <input type="password" value={editForm.password} onChange={e=>setEditForm({...editForm, password: e.target.value})} placeholder="Kosongkan jika tidak ingin mengubah password" className="px-3 py-2 border border-carbon rounded bg-surface-container-low" />

                <label className="font-bold">No WA</label>
                <input value={editForm.phone} onChange={e=>setEditForm({...editForm, phone: e.target.value})} className="px-3 py-2 border border-carbon rounded bg-surface-container-low" />

                <label className="font-bold">Nama Bisnis</label>
                <input required value={editForm.businessName} onChange={e=>setEditForm({...editForm, businessName: e.target.value})} className="px-3 py-2 border border-carbon rounded bg-surface-container-low" />

                <div className="flex items-center gap-2 mt-2">
                  <input type="checkbox" id="emailVerified" checked={editForm.emailVerified} onChange={e=>setEditForm({...editForm, emailVerified: e.target.checked})} className="w-5 h-5 accent-mint-pop" />
                  <label htmlFor="emailVerified" className="font-bold cursor-pointer">Status Terverifikasi (Email)</label>
                </div>

                <div className="flex gap-4 mt-2">
                  <div className="flex-1 flex flex-col gap-1">
                    <label className="font-bold">Role</label>
                    <select value={editForm.role} onChange={e=>setEditForm({...editForm, role: e.target.value})} className="px-3 py-2 border border-carbon rounded bg-surface-container-low">
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                  <div className="flex-1 flex flex-col gap-1">
                    <label className="font-bold">Paket</label>
                    <select value={editForm.plan} onChange={e=>setEditForm({...editForm, plan: e.target.value})} className="px-3 py-2 border border-carbon rounded bg-surface-container-low">
                      <option value="FREE">FREE</option>
                      <option value="STARTER">STARTER</option>
                      <option value="PRO">PRO</option>
                      <option value="ENTERPRISE">ENTERPRISE</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <button type="button" onClick={closeModal} className="flex-1 py-2 bg-paper-white text-carbon border border-carbon font-bold rounded-lg shadow-[2px_2px_0px_#000000]">Batal</button>
                  <button type="submit" disabled={loading} className="flex-1 py-2 bg-sunburst text-carbon border border-carbon font-bold rounded-lg shadow-[2px_2px_0px_#000000]">
                    {loading ? "Menyimpan..." : "Simpan"}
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
