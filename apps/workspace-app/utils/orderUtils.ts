import { OrderFile } from "../types/dashboard";

/**
 * Formats byte size into human-readable strings (KB, MB, GB).
 */
export function formatFileSize(size: number | string | undefined | null): string {
  if (!size) return "0 KB";
  const num = typeof size === "number" ? size : parseFloat(size);
  if (isNaN(num) || num <= 0) return "0 KB";

  if (num >= 1073741824) {
    return `${(num / 1073741824).toFixed(1)} GB`;
  }
  if (num >= 1048576) {
    return `${(num / 1048576).toFixed(1)} MB`;
  }
  if (num >= 1024) {
    return `${Math.round(num / 1024)} KB`;
  }
  return `${num} B`;
}

/**
 * Detects file category based on extension.
 */
export function getFileCategory(fileName: string): "3d" | "video" | "image" | "document" | "archive" | "audio" | "other" {
  if (!fileName) return "other";
  const ext = fileName.toLowerCase().split(".").pop() || "";

  if (["blend", "fbx", "obj", "gltf", "glb", "stl", "dae", "3ds", "c4d", "max", "ma", "mb"].includes(ext)) {
    return "3d";
  }
  if (["mp4", "mov", "avi", "mkv", "webm", "m4v"].includes(ext)) {
    return "video";
  }
  if (["png", "jpg", "jpeg", "exr", "hdr", "tga", "tiff", "psd", "webp"].includes(ext)) {
    return "image";
  }
  if (["pdf", "doc", "docx", "txt", "rtf", "md"].includes(ext)) {
    return "document";
  }
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) {
    return "archive";
  }
  if (["wav", "mp3", "aac", "flac", "ogg"].includes(ext)) {
    return "audio";
  }
  return "other";
}

/**
 * Categorizes files into client project briefs and finalized studio deliverables.
 */
export function classifyOrderFiles(files: OrderFile[] = []): { deliverables: OrderFile[]; briefs: OrderFile[] } {
  const deliverables: OrderFile[] = [];
  const briefs: OrderFile[] = [];

  for (const file of files) {
    const isExplicitDeliverable = file.fileType === "deliverable";
    const isExplicitBrief = file.fileType === "brief" || file.fileType === "asset";

    if (isExplicitDeliverable) {
      deliverables.push(file);
    } else if (isExplicitBrief) {
      briefs.push(file);
    } else {
      // Heuristic fallback based on name or category
      const cat = getFileCategory(file.fileName);
      if (file.fileName.toLowerCase().includes("deliverable") || file.fileName.toLowerCase().includes("final") || cat === "3d" || cat === "archive") {
        deliverables.push(file);
      } else {
        briefs.push(file);
      }
    }
  }

  return { deliverables, briefs };
}

/**
 * Calculates remaining unpaid balance in Kobo.
 */
export function calculateRemainingOrderBalance(amountKobo: number, amountPaidKobo: number): number {
  const total = Math.max(0, amountKobo || 0);
  const paid = Math.max(0, amountPaidKobo || 0);
  return Math.max(0, total - paid);
}
