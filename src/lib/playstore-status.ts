export type PlayStoreStatusKey =
  | "WAITING_ASSETS"
  | "SUBMITTED"
  | "REVISION_NEEDED"
  | "IN_REVIEW"
  | "PUBLISHED";

export const PLAYSTORE_STATUS_META: Record<
  PlayStoreStatusKey,
  { label: string; shortLabel: string; editableByUser: boolean; toneClass: string }
> = {
  WAITING_ASSETS: {
    label: "Menunggu Kelengkapan Berkas",
    shortLabel: "Menunggu Berkas",
    editableByUser: true,
    toneClass: "bg-sunburst/45 text-carbon border-carbon/40",
  },
  SUBMITTED: {
    label: "Pemeriksaan Berkas",
    shortLabel: "Pemeriksaan Berkas",
    editableByUser: true,
    toneClass: "bg-sky-wash text-carbon border-carbon/40",
  },
  REVISION_NEEDED: {
    label: "Perlu Perbaikan Berkas",
    shortLabel: "Perlu Perbaikan",
    editableByUser: true,
    toneClass: "bg-error-container text-on-error-container border-error/50",
  },
  IN_REVIEW: {
    label: "Proses Publikasi & Tinjauan Google Play",
    shortLabel: "Tinjauan Google Play",
    editableByUser: false,
    toneClass: "bg-lavender text-carbon border-carbon/40",
  },
  PUBLISHED: {
    label: "Sudah Tayang di Google Play Store",
    shortLabel: "Sudah Tayang",
    editableByUser: false,
    toneClass: "bg-mint-pop text-carbon border-carbon/40",
  },
};

export function getPlayStoreStatusMeta(status?: string | null) {
  if (status && status in PLAYSTORE_STATUS_META) {
    return PLAYSTORE_STATUS_META[status as PlayStoreStatusKey];
  }
  return PLAYSTORE_STATUS_META.WAITING_ASSETS;
}

export function canUserEditPlayStoreAssets(status?: string | null): boolean {
  return getPlayStoreStatusMeta(status).editableByUser;
}
