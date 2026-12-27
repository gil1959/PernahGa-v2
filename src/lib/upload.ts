import crypto from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";

export type UploadRule = "IMAGE" | "DOCUMENT" | "AAB";

const STORAGE_ROOT = path.resolve(process.cwd(), "storage", "uploads");

const MAX_BYTES: Record<UploadRule, number> = {
  IMAGE: 5 * 1024 * 1024, // 5 MB
  DOCUMENT: 5 * 1024 * 1024, // 5 MB
  AAB: 150 * 1024 * 1024, // 150 MB
};

const ALLOWED_EXTS: Record<UploadRule, string[]> = {
  IMAGE: [".png", ".jpg", ".jpeg", ".webp"],
  DOCUMENT: [".pdf", ".png", ".jpg", ".jpeg", ".webp"],
  AAB: [".aab"],
};

function matchesMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 4) return false;
  if (ext === ".png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === ".webp") {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === ".pdf") {
    return buf.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (ext === ".aab") {
    // Android App Bundle is a ZIP archive (PK\x03\x04)
    return buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05) && (buf[3] === 0x04 || buf[3] === 0x06);
  }
  return false;
}

export async function saveValidatedUpload(
  file: File,
  rule: UploadRule,
  subfolder: string
): Promise<{ relativePath: string; originalName: string; size: number }> {
  const safeSubfolder = subfolder.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!safeSubfolder) {
    throw new Error("Folder penyimpanan tidak valid.");
  }

  const maxBytes = MAX_BYTES[rule];
  if (file.size <= 0) {
    throw new Error("Berkas yang diunggah kosong.");
  }
  if (file.size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`Ukuran berkas melebihi batas maksimal ${mb} MB.`);
  }

  const baseName = path.basename(file.name || "file");
  const ext = path.extname(baseName).toLowerCase();
  if (!ALLOWED_EXTS[rule].includes(ext)) {
    throw new Error(
      `Format berkas ${ext || "tidak dikenal"} tidak diizinkan. Format yang diterima: ${ALLOWED_EXTS[rule].join(", ")}.`
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesMagicBytes(buffer, ext)) {
    throw new Error("Isi berkas tidak sesuai dengan format ekstensi yang dipilih.");
  }

  const targetDir = path.resolve(STORAGE_ROOT, safeSubfolder);
  if (!targetDir.startsWith(STORAGE_ROOT)) {
    throw new Error("Jalur penyimpanan tidak valid.");
  }

  await mkdir(targetDir, { recursive: true });
  const storedName = `${Date.now()}_${crypto.randomUUID()}${ext}`;
  const fullPath = path.resolve(targetDir, storedName);
  if (!fullPath.startsWith(targetDir)) {
    throw new Error("Nama berkas tidak valid.");
  }

  await writeFile(fullPath, buffer);

  return {
    relativePath: `${safeSubfolder}/${storedName}`,
    originalName: baseName.slice(0, 180),
    size: buffer.length,
  };
}

export function resolveStoredFilePath(relativePath: string): string | null {
  if (!relativePath || relativePath.includes("..") || path.isAbsolute(relativePath)) {
    return null;
  }
  const normalized = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const fullPath = path.resolve(STORAGE_ROOT, normalized);
  if (!fullPath.startsWith(STORAGE_ROOT + path.sep)) {
    return null;
  }
  return fullPath;
}
