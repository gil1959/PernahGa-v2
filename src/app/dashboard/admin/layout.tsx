import AdminSidebar from "@/components/AdminSidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-soft-mist">
      <AdminSidebar />
      <div className="ml-72 flex-1 h-screen overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
