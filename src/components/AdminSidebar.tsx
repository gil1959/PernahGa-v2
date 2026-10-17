"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminSidebar() {
  const pathname = usePathname();
  
  const navLinks = [
    { href: "/dashboard/admin", icon: "grid_view", label: "Ringkasan Sistem" },
    { href: "/dashboard/admin/clients", icon: "group", label: "Manajemen Klien" },
    { href: "/dashboard/admin/blog", icon: "article", label: "Manajemen Blog" },
    { href: "/dashboard/admin/web-tickets", icon: "web", label: "Tiket Website" },
    { href: "/dashboard/admin/revenue", icon: "payments", label: "Penagihan & Pendapatan" },
    { href: "/dashboard/admin/ai-health", icon: "health_and_safety", label: "Pantau AI" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-72 bg-paper-white border-r border-carbon z-50 flex flex-col justify-between overflow-y-auto">
      <div className="p-space-lg">
        <div className="flex flex-col gap-space-xs mb-space-lg">
          <div className="flex items-center gap-space-sm">
            <div className="w-9 h-9 rounded-full bg-mint-pop border border-carbon overflow-hidden flex items-center justify-center shadow-[1px_1px_0px_#000000]">
              <img src="/logo.png" alt="PernahGa Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-headline-md text-headline-md tracking-tight text-carbon">PernahGa</span>
          </div>
          <div className="inline-flex items-center self-start px-space-sm py-space-xs rounded-full bg-sunburst border border-carbon">
            <span className="font-label-sm text-label-sm uppercase tracking-wide text-carbon font-bold">SUPER ADMIN / PUSAT KOMANDO</span>
          </div>
        </div>
        <nav className="flex flex-col gap-space-xs">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-space-sm px-space-md py-space-sm rounded-full transition-all font-label-md text-label-md ${
                  isActive 
                    ? "bg-electric-blue text-carbon border border-carbon font-bold shadow-[2px_2px_0px_#000000]" 
                    : "text-on-surface-variant hover:bg-sky-wash hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
          <Link 
            href="/dashboard/admin/pages"
            className={`flex items-center gap-space-sm px-space-md py-space-sm rounded-full transition-all font-label-md text-label-md mt-4 ${
              pathname === "/dashboard/admin/pages"
                ? "bg-electric-blue text-carbon border border-carbon font-bold shadow-[2px_2px_0px_#000000]" 
                : "text-on-surface-variant hover:bg-sky-wash hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-lg">edit_document</span>Manajemen Page
          </Link>
          <Link 
            href="/dashboard/admin/settings"
            className={`flex items-center gap-space-sm px-space-md py-space-sm rounded-full transition-all font-label-md text-label-md mt-4 ${
              pathname === "/dashboard/admin/settings"
                ? "bg-electric-blue text-carbon border border-carbon font-bold shadow-[2px_2px_0px_#000000]" 
                : "text-on-surface-variant hover:bg-sky-wash hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-lg">settings</span>Pengaturan Sistem
          </Link>
        </nav>
      </div>
      <div className="p-space-lg flex flex-col gap-3">
        <Link className="flex items-center justify-center gap-space-sm px-space-md py-space-sm rounded-full bg-carbon text-paper-white font-label-md text-label-md hover:opacity-90 transition-opacity w-full" href="/">
          <span className="material-symbols-outlined text-lg">public</span>Kembali ke Web
        </Link>
        <button className="flex items-center justify-center gap-space-sm px-space-md py-space-sm rounded-full border border-carbon text-carbon font-label-md text-label-md hover:bg-soft-mist transition-colors w-full" onClick={() => { document.cookie = 'pg_token=; Max-Age=0; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;'; localStorage.removeItem('token'); localStorage.removeItem('role'); window.location.href = '/login'; }}>
          <span className="material-symbols-outlined text-lg">logout</span>Keluar (Logout)
        </button>
      </div>
    </aside>
  );
}
