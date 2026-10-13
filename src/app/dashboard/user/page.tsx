import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function UserDashboard() {
  const sessionUser = await getUserFromSession();
  
  if (!sessionUser) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.userId },
    include: { business: true }
  });

  if (!user) redirect("/login");

  return (
    <main className="w-full pt-20 px-gutter bg-surface min-h-screen">
          <div className="w-full max-w-7xl mx-auto flex flex-col gap-space-xl pb-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-paper-white border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000]">
                <h3 className="text-sm font-bold text-on-surface-variant uppercase mb-2">Paket Langganan</h3>
                <p className="text-3xl font-black text-mint-pop">{user.business?.plan}</p>
                <button className="mt-4 px-4 py-2 bg-carbon text-paper-white rounded-lg text-sm font-bold">Upgrade Paket</button>
              </div>
              <div className="bg-paper-white border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000]">
                <h3 className="text-sm font-bold text-on-surface-variant uppercase mb-2">Pesan WhatsApp AI</h3>
                <p className="text-4xl font-black text-carbon">0 / 500</p>
                <p className="text-xs text-on-surface-variant mt-2">Batas pesan bulanan</p>
              </div>
              <div className="bg-paper-white border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000]">
                <h3 className="text-sm font-bold text-on-surface-variant uppercase mb-2">Status AI Pega</h3>
                <div className="flex items-center gap-2 mt-2">
                   <div className="w-4 h-4 rounded-full bg-red-500 border border-carbon"></div>
                   <span className="font-bold text-lg">Belum Terhubung</span>
                </div>
                <p className="text-xs text-on-surface-variant mt-2">Hubungkan WhatsApp Anda di menu WA CS.</p>
              </div>
            </div>
            
            <div className="bg-sunburst border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000] flex justify-between items-center">
               <div>
                  <h2 className="text-2xl font-black text-carbon mb-1">Profil Bisnis Anda</h2>
                  <p className="text-carbon font-medium">Lengkapi katalog produk agar Pega AI bisa membalas pelanggan dengan akurat.</p>
               </div>
               <a href="/dashboard/user/settings" className="px-6 py-3 bg-paper-white border border-carbon text-carbon font-bold rounded-full shadow-[2px_2px_0px_#000000] hover:-translate-y-1 transition-transform">
                 Lengkapi Profil
               </a>
            </div>
          </div>
        </main>
  );
}
