"use client";

import { useEffect, useState } from "react";
import type { PublicServicePackage } from "@/lib/packages";
import { formatRupiah } from "@/lib/sanitize";
import CheckoutModal from "@/components/CheckoutModal";
import { IconArrowRight, IconCheck, IconMessageSquare } from "@/components/Icons";

type PackagePricingGridProps = {
  initialPackages: PublicServicePackage[];
  category: "SUBSCRIPTION" | "PLAYSTORE_UPLOAD";
  cardSurface?: "paper" | "background";
};

function formatCompactPrice(price: number): string {
  if (price >= 1000 && price % 1000 === 0 && price < 1000000) {
    return `Rp${price / 1000}rb`;
  }
  return formatRupiah(price);
}

export default function PackagePricingGrid({
  initialPackages,
  category,
  cardSurface = "paper",
}: PackagePricingGridProps) {
  const [packages, setPackages] = useState<PublicServicePackage[]>(initialPackages);
  const [adminWhatsapp, setAdminWhatsapp] = useState("6281538724063");
  const [selectedPkg, setSelectedPkg] = useState<PublicServicePackage | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/packages?category=${category}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data?.packages) && data.packages.length > 0) {
          setPackages(data.packages);
        }
      })
      .catch(() => null);

    fetch("/api/public/config")
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.adminWhatsapp) {
          setAdminWhatsapp(data.adminWhatsapp);
        }
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [category]);

  const baseCardClass =
    cardSurface === "paper" ? "bg-paper-white" : "bg-background";

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {packages.map((pkg) => {
          const isPopular = pkg.isPopular;
          const waHref = `https://wa.me/${adminWhatsapp}?text=${encodeURIComponent(
            `Halo Admin PernahGa, saya ingin berkonsultasi mengenai paket ${pkg.name}.`
          )}`;

          return (
            <div
              key={pkg.id}
              className={`${
                isPopular
                  ? "bg-sunburst/20 border-2 border-carbon shadow-[6px_6px_0px_#000000]"
                  : `${baseCardClass} border border-carbon`
              } rounded-[28px] p-6 lg:p-7 flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-headline-md text-headline-md text-carbon">
                    {pkg.name}
                  </span>
                  {pkg.badge && (
                    <span
                      className={`px-3 py-0.5 rounded-full border border-carbon font-label-sm text-label-sm ${
                        isPopular
                          ? "bg-sunburst text-carbon font-bold"
                          : "bg-background text-on-surface-variant"
                      }`}
                    >
                      {pkg.badge}
                    </span>
                  )}
                </div>

                <p className="font-body-sm text-body-sm text-on-surface-variant mb-5">
                  {pkg.description}
                </p>

                <div className="mb-6 pb-4 border-b border-carbon/20">
                  {pkg.isCustomPrice ? (
                    <>
                      <span className="font-display-lg text-[52px] leading-none text-carbon">
                        Kustom
                      </span>
                      <span className="font-label-md text-label-md text-on-surface-variant block mt-1">
                        {pkg.billingCycle}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-display-lg text-[52px] leading-none text-carbon tabular-nums">
                        {formatCompactPrice(pkg.price)}
                      </span>
                      <span className="font-label-md text-label-md text-on-surface-variant ml-1.5">
                        {pkg.billingCycle}
                      </span>
                    </>
                  )}
                </div>

                {category === "PLAYSTORE_UPLOAD" && (
                  <div className="mb-5 p-3.5 rounded-2xl border border-carbon/15 bg-paper-white/80">
                    <p className="font-label-sm text-xs text-carbon uppercase tracking-wider mb-2">
                      Cakupan Pengerjaan Aset
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <span className="font-semibold text-carbon">
                        {pkg.includesIcon ? "Icon: Dibuatkan Tim" : "Icon: Siapkan Sendiri"}
                      </span>
                      <span className="font-semibold text-carbon">
                        {pkg.includesFeatureGraphic
                          ? "Banner: Dibuatkan Tim"
                          : "Banner: Siapkan Sendiri"}
                      </span>
                      <span className="font-semibold text-carbon">
                        {pkg.includesScreenshots
                          ? "Screenshot: Dibuatkan Tim"
                          : "Screenshot: Siapkan Sendiri"}
                      </span>
                      <span className="font-semibold text-carbon">
                        {pkg.includesPrivacyPolicy
                          ? "Privacy Policy: Dibuatkan"
                          : "Privacy Policy: Link Sendiri"}
                      </span>
                    </div>
                  </div>
                )}

                <ul className="space-y-2.5 font-body-sm text-body-sm text-carbon mb-7">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <IconCheck
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isPopular ? "text-secondary" : "text-primary"
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {pkg.isCustomPrice ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] w-full inline-flex items-center justify-center gap-2 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md hover:bg-soft-mist transition-colors"
                >
                  <IconMessageSquare className="w-4 h-4 text-primary" />
                  <span>Hubungi Tim Kami</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedPkg(pkg)}
                  className={`min-h-[46px] w-full inline-flex items-center justify-center gap-2 rounded-full border border-carbon font-label-md text-label-md transition-colors cursor-pointer ${
                    isPopular
                      ? "bg-carbon text-paper-white hover:bg-primary hover:border-primary"
                      : "bg-paper-white text-carbon hover:bg-carbon hover:text-paper-white"
                  }`}
                >
                  <span>Bayar Sekarang</span>
                  <IconArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <CheckoutModal pkg={selectedPkg} onClose={() => setSelectedPkg(null)} />
    </>
  );
}
