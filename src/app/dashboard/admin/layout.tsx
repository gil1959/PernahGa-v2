import AdminSidebar from "@/components/AdminSidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <div className="pt-14 lg:pt-0 lg:ml-64 flex-1 min-w-0 min-h-screen">
        {children}
      </div>
    </div>
  );
}
