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
    orderBy: { createdAt: 'desc' },
    include: { business: true }
  });

  return (
    <main className="w-full pt-10 px-gutter bg-surface min-h-screen">
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-space-xl pb-10">
        <ClientManager initialUsers={users} />
      </div>
    </main>
  );
}
