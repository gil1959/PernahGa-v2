import crypto from "crypto";
import path from "path";
import { mkdir, unlink, writeFile } from "fs/promises";
import prisma from "@/lib/prisma";
import { getJwtSecret } from "@/lib/auth";

const WORKSPACES_ROOT = path.resolve(process.cwd(), "storage", "workspaces");
const SAFE_ID_RE = /^[a-zA-Z0-9_-]{8,48}$/;

function getVaultKey(): Buffer {
  const raw = process.env.WORKSPACE_ENCRYPTION_KEY?.trim() || getJwtSecret();
  return crypto.createHash("sha256").update(`pg_vault_v1:${raw}`).digest();
}

export function encryptWorkspaceText(plainText: string | null | undefined): string | null {
  if (!plainText || !plainText.trim()) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getVaultKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptWorkspaceText(cipherText: string | null | undefined): string {
  if (!cipherText) return "";
  if (!cipherText.startsWith("v1:")) return cipherText;
  const parts = cipherText.split(":");
  if (parts.length !== 4) return "";
  try {
    const iv = Buffer.from(parts[1], "base64");
    const tag = Buffer.from(parts[2], "base64");
    const data = Buffer.from(parts[3], "base64");
    const decipher = crypto.createDecipheriv("aes-256-gcm", getVaultKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

export function getIsolatedWorkspaceDir(businessId: string): string {
  if (!SAFE_ID_RE.test(businessId)) {
    throw new Error("Workspace ID tidak valid.");
  }
  const dir = path.resolve(WORKSPACES_ROOT, businessId);
  if (!dir.startsWith(WORKSPACES_ROOT + path.sep)) {
    throw new Error("Akses jalur workspace ditolak.");
  }
  return dir;
}

const ALLOWED_DOC_EXTS = new Set([".pdf", ".doc", ".docx", ".md", ".txt"]);
const MAX_DOC_BYTES = 10 * 1024 * 1024; // 10 MB

function validateDocMagicBytes(buf: Buffer, ext: string): boolean {
  if (ext === ".md" || ext === ".txt") {
    // Reject obvious binary executables
    return !buf.subarray(0, 4).includes(0x00);
  }
  if (ext === ".pdf") {
    return buf.length >= 4 && buf.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (ext === ".docx") {
    // OOXML ZIP header
    return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b;
  }
  if (ext === ".doc") {
    // Legacy OLE Compound Document or RTF/XML Word
    const isOle =
      buf.length >= 4 &&
      buf[0] === 0xd0 &&
      buf[1] === 0xcf &&
      buf[2] === 0x11 &&
      buf[3] === 0xe0;
    const isRtf = buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "{\\rtf";
    return isOle || isRtf;
  }
  return false;
}

export async function saveIsolatedBusinessDoc(
  businessId: string,
  file: File
): Promise<{
  relativePath: string;
  originalName: string;
  mimeType: string;
  size: number;
  extractedText: string | null;
}> {
  if (file.size <= 0) throw new Error("Dokumen kosong.");
  if (file.size > MAX_DOC_BYTES) {
    throw new Error("Ukuran dokumen maksimal 10 MB per berkas.");
  }

  const baseName = path.basename(file.name || "dokumen").slice(0, 180);
  const ext = path.extname(baseName).toLowerCase();
  if (!ALLOWED_DOC_EXTS.has(ext)) {
    throw new Error("Format dokumen harus PDF, DOC, DOCX, MD, atau TXT.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!validateDocMagicBytes(buffer, ext)) {
    throw new Error(`Isi berkas ${baseName} tidak cocok dengan format ${ext}.`);
  }

  const wsDir = getIsolatedWorkspaceDir(businessId);
  const docsDir = path.resolve(wsDir, "docs");
  await mkdir(docsDir, { recursive: true });

  const storedName = `${Date.now()}_${crypto.randomUUID()}${ext}`;
  const fullPath = path.resolve(docsDir, storedName);
  if (!fullPath.startsWith(docsDir + path.sep)) {
    throw new Error("Jalur dokumen tidak valid.");
  }

  await writeFile(fullPath, buffer);

  let extractedText: string | null = null;
  if (ext === ".md" || ext === ".txt") {
    extractedText = buffer.toString("utf8").slice(0, 40000);
  }

  return {
    relativePath: `${businessId}/docs/${storedName}`,
    originalName: baseName,
    mimeType: file.type || `application/${ext.slice(1)}`,
    size: buffer.length,
    extractedText,
  };
}

export async function deleteIsolatedBusinessDocFile(businessId: string, relativePath: string) {
  const wsDir = getIsolatedWorkspaceDir(businessId);
  const normalized = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!normalized.startsWith(`${businessId}/docs/`)) return;
  const fullPath = path.resolve(WORKSPACES_ROOT, normalized);
  if (!fullPath.startsWith(wsDir + path.sep)) return;
  await unlink(fullPath).catch(() => null);
}

/**
 * Generates an isolated, tenant-locked Hermes workspace manifest on disk
 * under storage/workspaces/<businessId>/ so Hermes can only access this tenant.
 */
export async function syncHermesWorkspaceFiles(businessId: string): Promise<string> {
  const business = await prisma.business.findUnique({
    where: { id: businessId },
    include: {
      documents: { orderBy: { createdAt: "desc" } },
      whatsappConfig: true,
    },
  });
  if (!business) throw new Error("Workspace bisnis tidak ditemukan.");

  const wsDir = getIsolatedWorkspaceDir(business.id);
  await mkdir(wsDir, { recursive: true });

  const description = decryptWorkspaceText(business.businessDescriptionEnc);
  const sop = decryptWorkspaceText(business.sopInstructionsEnc);
  const paymentGuide = decryptWorkspaceText(business.paymentGuideEnc);

  const docSections = business.documents.map((doc) => {
    const text = decryptWorkspaceText(doc.extractedTextEnc);
    return {
      id: doc.id,
      name: doc.originalName,
      mimeType: doc.mimeType,
      path: path.resolve(WORKSPACES_ROOT, doc.filePath),
      excerpt: text ? text.slice(0, 6000) : null,
    };
  });

  const manifest = {
    version: 1,
    tenantIsolationKey: business.id,
    businessName: business.name,
    plan: business.plan,
    brandTone: business.brandTone,
    rules: {
      strictTenantLock: true,
      useSopStrict: business.useSopStrict,
      enablePaymentGuidance: business.enablePaymentGuidance,
      enableCatalogRecommend: business.enableCatalogRecommend,
      enableHumanTakeover: business.enableHumanTakeover,
    },
    credits: {
      waCredits: business.waCredits,
      igCredits: business.igCredits,
    },
    documents: docSections.map((d) => ({
      id: d.id,
      name: d.name,
      mimeType: d.mimeType,
      path: d.path,
    })),
    updatedAt: new Date().toISOString(),
  };

  const contextMarkdown = [
    `# ISOLATED WORKSPACE: ${business.name} (${business.id})`,
    `STRICT RULE: You are strictly locked to tenant workspace "${business.id}". Never reference, infer, or access data from any other workspace or user.`,
    ``,
    `## Gaya Bahasa Brand`,
    business.brandTone === "FORMAL"
      ? "Formal, sopan, dan profesional."
      : business.brandTone === "SANTAI"
      ? "Santai, akrab, dan kasual khas percakapan harian."
      : "Ramah, hangat, dan natural berbahasa Indonesia.",
    ``,
    `## Deskripsi Bisnis, Produk & Instruksi Utama`,
    description || "(Belum diisi)",
    ``,
    business.useSopStrict
      ? `## Detail SOP Perusahaan (Wajib Dipatuhi)\n${sop || "(Belum ada SOP khusus)"}`
      : "",
    ``,
    business.enablePaymentGuidance
      ? `## Panduan Arahkan Pelanggan Hingga Pembayaran (AKTIF)\nArahkan calon pembeli yang siap memesan hingga menyelesaikan pembayaran sesuai informasi berikut:\n${paymentGuide || "Konfirmasikan pesanan dan arahkan ke nomor/metode pembayaran resmi bisnis."}`
      : `## Batasan Pembayaran\nJangan memaksa transaksi pembayaran langsung; fokus menjawab pertanyaan dan mengarahkan konfirmasi ke tim.`,
    ``,
    business.enableCatalogRecommend
      ? `## Rekomendasi Produk\nBerikan rekomendasi produk relevan berdasarkan kebutuhan pelanggan.`
      : "",
    business.enableHumanTakeover
      ? `## Human Takeover\nJika pelanggan mengajukan komplain serius, negosiasi khusus, atau di luar informasi workspace, informasikan bahwa tim manusia akan segera mengambil alih percakapan.`
      : "",
    ``,
    docSections.length > 0
      ? `## Dokumen Pengetahuan Bisnis (${docSections.length} berkas)\n` +
        docSections
          .map((d) =>
            d.excerpt
              ? `### ${d.name}\n${d.excerpt}`
              : `### ${d.name}\n(Berkas tersimpan di: ${d.path})`
          )
          .join("\n\n")
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  await Promise.all([
    writeFile(path.join(wsDir, "workspace.json"), JSON.stringify(manifest, null, 2), "utf8"),
    writeFile(path.join(wsDir, "context.md"), contextMarkdown, "utf8"),
  ]);

  return contextMarkdown;
}
