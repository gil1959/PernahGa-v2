import UserSidebar from "@/components/UserSidebar";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-soft-mist">
      <UserSidebar />
      <div className="ml-72 flex-1 h-screen overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
