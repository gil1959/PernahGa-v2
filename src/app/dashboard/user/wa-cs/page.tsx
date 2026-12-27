import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import ComingSoonFeatureCard from "@/components/ComingSoonFeatureCard";

export default async function UserWACSPage() {
  const session = await getUserFromSession();
  if (!session) redirect("/login");

  return (
    <ComingSoonFeatureCard
      title="WhatsApp AI CS"
      description="Otomatisasi layanan pelanggan WhatsApp Bisnis 24 jam bersama asisten AI Pega."
    />
  );
}
