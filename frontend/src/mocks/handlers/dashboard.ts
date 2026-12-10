import { http, HttpResponse } from "msw";
import { mockDocuments } from "@/mocks/data";
import type { DashboardStats } from "@/types";

function computeDashboardStats(): DashboardStats {
  let ready = 0;
  let processing = 0;
  let failed = 0;

  for (const doc of mockDocuments) {
    if (doc.status === "READY") {
      ready += 1;
    } else if (doc.status === "PROCESSING" || doc.status === "UPLOADING") {
      processing += 1;
    } else if (doc.status === "FAILED") {
      failed += 1;
    }
  }

  return {
    total: mockDocuments.length,
    ready,
    processing,
    failed,
  };
}

export const dashboardHandlers = [
  http.get("/api/dashboard/stats", () =>
    HttpResponse.json(computeDashboardStats()),
  ),
];
