import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import ComingSoonFeatureCard from "@/components/ComingSoonFeatureCard";
import CustomWebTicketForm from "./CustomWebTicketForm";

export default async function UserCustomWebPage() {
  const session = await getUserFromSession();
  if (!session) redirect("/login");

  const business = await prisma.business.findUnique({
    where: { userId: session.userId },
    select: { customWebUnlocked: true },
  });

  if (!business?.customWebUnlocked) {
    return (
      <ComingSoonFeatureCard
        title="Website Bisnis"
        description="Pengajuan pembuatan website bisnis, katalog produk, dan pembaruan halaman kustom."
      />
    );
  }

  return <CustomWebTicketForm />;
}
