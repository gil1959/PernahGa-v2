import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import ComingSoonFeatureCard from "@/components/ComingSoonFeatureCard";

export default async function UserIGContentPage() {
  const session = await getUserFromSession();
  if (!session) redirect("/login");

  return (
    <ComingSoonFeatureCard
      title="Konten Instagram"
      description="Draf caption, perencanaan visual, dan penjadwalan publikasi otomatis akun Instagram Bisnis."
    />
  );
}
