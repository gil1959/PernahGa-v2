import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await getUserFromSession();
  if (!user) redirect("/login");

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4 uppercase">ig-content</h1>
      <p>Modul ig-content sedang disiapkan untuk akun Anda.</p>
      <a href="/dashboard/user" className="text-mint-pop underline mt-4 block font-bold">Kembali ke Dashboard Utama</a>
    </div>
  )
}
