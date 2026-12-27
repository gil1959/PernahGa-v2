import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import ComingSoonFeatureCard from "@/components/ComingSoonFeatureCard";

export default async function UserCustomWebPage() {
  const session = await getUserFromSession();
  if (!session) redirect("/login");

  return (
    <ComingSoonFeatureCard
      title="Website Bisnis"
      description="Pengajuan pembuatan website bisnis, katalog produk, dan pembaruan halaman kustom."
    />
  );
}
