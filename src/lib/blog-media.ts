import { isSafeHttpUrl } from "@/lib/sanitize";

export type BlogGalleryImage = {
  url: string;
  alt: string;
  caption?: string;
};

export function isValidBlogImageUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/api/media/blog/") || trimmed.startsWith("/")) {
    return !trimmed.includes("..");
  }
  return isSafeHttpUrl(trimmed);
}

export function normalizeBlogImageUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 1000);
  if (!trimmed) return null;
  return isValidBlogImageUrl(trimmed) ? trimmed : null;
}

export function parseBlogGallery(raw: string | null | undefined): BlogGalleryImage[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === "object" && isValidBlogImageUrl(item.url))
      .map((item) => ({
        url: String(item.url).trim(),
        alt: typeof item.alt === "string" ? item.alt.trim().slice(0, 200) : "",
        caption: typeof item.caption === "string" ? item.caption.trim().slice(0, 300) : "",
      }));
  } catch {
    return [];
  }
}

export function sanitizeBlogGalleryInput(input: unknown): BlogGalleryImage[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, 20)
    .filter((item) => item && typeof item === "object" && isValidBlogImageUrl((item as { url?: string }).url))
    .map((item) => {
      const obj = item as { url: string; alt?: unknown; caption?: unknown };
      return {
        url: obj.url.trim().slice(0, 1000),
        alt: typeof obj.alt === "string" ? obj.alt.trim().slice(0, 200) : "",
        caption: typeof obj.caption === "string" ? obj.caption.trim().slice(0, 300) : "",
      };
    });
}

export function toAbsoluteImageUrl(url: string, siteUrl: string): string {
  const cleanSite = siteUrl.replace(/\/+$/, "");
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  return `${cleanSite}${url.startsWith("/") ? url : `/${url}`}`;
}
