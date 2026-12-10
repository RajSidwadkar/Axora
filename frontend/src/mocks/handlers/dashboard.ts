import { http, HttpResponse } from "msw";
import {
  getDocumentExtension,
  getDocumentSizeBytes,
} from "@/features/dashboard/fileStats";
import { mockCollections, mockDocuments } from "@/mocks/data";
import type { CollectionSummary, DashboardStats, FileTypeStat } from "@/types";

const STORAGE_QUOTA_BYTES = 5 * 1024 * 1024 * 1024;

function computeDashboardStats(): DashboardStats {
  let ready = 0;
  let processing = 0;
  let failed = 0;
  let totalStorageBytes = 0;
  const typeMap = new Map<string, FileTypeStat>();

  for (const doc of mockDocuments) {
    if (doc.status === "READY") {
      ready += 1;
    } else if (doc.status === "PROCESSING" || doc.status === "UPLOADING") {
      processing += 1;
    } else if (doc.status === "FAILED") {
      failed += 1;
    }

    const bytes = getDocumentSizeBytes(doc);
    totalStorageBytes += bytes;

    const ext = getDocumentExtension(doc.name);
    const existing = typeMap.get(ext);
    if (existing) {
      existing.count += 1;
      existing.bytes += bytes;
    } else {
      typeMap.set(ext, { type: ext, count: 1, bytes });
    }
  }

  const byFileType = Array.from(typeMap.values()).sort(
    (a, b) => b.count - a.count || b.bytes - a.bytes,
  );

  const topCollections: CollectionSummary[] = mockCollections
    .map((col) => ({
      id: col.id,
      name: col.name,
      documentCount: col.documents.length,
    }))
    .sort((a, b) => b.documentCount - a.documentCount);

  return {
    total: mockDocuments.length,
    ready,
    processing,
    failed,
    totalStorageBytes,
    storageQuotaBytes: STORAGE_QUOTA_BYTES,
    byFileType,
    topCollections,
  };
}

export const dashboardHandlers = [
  http.get("/api/dashboard/stats", () =>
    HttpResponse.json(computeDashboardStats()),
  ),
];
