export function sanitizeHtml(input: string): string {
  if (!input) return "";
  let clean = input;
  // Remove dangerous executable tags and their contents
  clean = clean.replace(/<(script|iframe|object|embed|style|form|input|button|textarea|select|meta|link|base)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  clean = clean.replace(/<(script|iframe|object|embed|style|form|input|button|textarea|select|meta|link|base)\b[^>]*\/?>/gi, "");
  // Remove inline event handlers (onClick, onError, etc.)
  clean = clean.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  // Neutralize javascript:, vbscript:, and data:text/html URIs in href/src
  clean = clean.replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html):[^"']*\2/gi, '$1="#"');
  clean = clean.replace(/(href|src)\s*=\s*(?:javascript|vbscript):[^\s>]+/gi, '$1="#"');
  return clean;
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function normalizeWhatsappNumber(raw: string | null | undefined, fallback = "6281538724063"): string {
  const digits = (raw || "").replace(/\D+/g, "");
  if (!digits) return fallback;
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
