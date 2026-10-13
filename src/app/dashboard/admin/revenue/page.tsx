import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminRevenue() {
  const user = await getUserFromSession();
  if (!user || user.role !== "ADMIN") redirect("/login");

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Penagihan & Pendapatan</h1>
      <p>Halaman ini sedang dalam pengembangan.</p>
      <a href="/dashboard/admin" className="text-mint-pop underline mt-4 block">Kembali ke Ringkasan</a>
    </div>
  )
}
