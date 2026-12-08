import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import ClientManager from "./ClientManager";

export default async function AdminClients() {
  const user = await getUserFromSession();

  if (!user || user.role !== "ADMIN") {
    redirect("/login");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { business: true },
  });

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Manajemen Klien
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Lihat detail akun, perbarui paket langganan, atau kelola verifikasi klien.
        </p>
      </div>
      <ClientManager initialUsers={users} />
    </main>
  );
}
