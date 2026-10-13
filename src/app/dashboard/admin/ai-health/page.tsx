import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminAI() {
  const user = await getUserFromSession();
  if (!user || user.role !== "ADMIN") redirect("/login");

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Pemantauan AI</h1>
      <p>Pemantauan koneksi server AI dan WhatsApp Cloud API.</p>
      <a href="/dashboard/admin" className="text-mint-pop underline mt-4 block">Kembali ke Ringkasan</a>
    </div>
  )
}
