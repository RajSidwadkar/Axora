import type { Document } from "@/types";

export function getDocumentExtension(name: string): string {
  const dotIndex = name.lastIndexOf(".");
  if (dotIndex === -1 || dotIndex === name.length - 1) {
    return "OTHER";
  }
  return name.slice(dotIndex + 1).toUpperCase();
}

export function getDocumentSizeBytes(
  doc: Pick<Document, "id" | "name"> & { size?: number; fileSize?: number },
): number {
  if (typeof doc.fileSize === "number" && Number.isFinite(doc.fileSize)) {
    return doc.fileSize;
  }
  if (typeof doc.size === "number" && Number.isFinite(doc.size)) {
    return doc.size;
  }

  const ext = getDocumentExtension(doc.name);
  if (ext === "PDF") {
    return 2_450_000 + ((doc.id * 487_219) % 3_100_000);
  }
  if (ext === "XLSX") {
    return 1_120_000 + ((doc.id * 319_487) % 2_400_000);
  }
  if (ext === "DOCX") {
    return 540_000 + ((doc.id * 197_113) % 1_450_000);
  }
  return 48_000 + ((doc.id * 29_473) % 180_000);
}
