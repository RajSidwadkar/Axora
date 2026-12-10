import { http, HttpResponse } from "msw";
import type { CompareLine } from "@/features/documents/compareApi";

const compareLines: CompareLine[] = [
  { type: "unchanged", text: "INVOICE" },
  { type: "unchanged", text: "Vendor: Axora Cloud Services Pvt Ltd" },
  { type: "unchanged", text: "Invoice number: INV-1001" },
  { type: "removed", text: "Issue date: 2026-11-28" },
  { type: "added", text: "Issue date: 2026-12-01" },
  { type: "removed", text: "Due date: 2026-12-12" },
  { type: "added", text: "Due date: 2026-12-15" },
  { type: "unchanged", text: "Bill to: Horizon Logistics Ltd" },
  { type: "unchanged", text: "GSTIN: 29AABCH1234F1Z5" },
  { type: "unchanged", text: "Currency: INR" },
  { type: "unchanged", text: "Item 1: Document OCR Pipeline (10,000 pages) - 8,000" },
  { type: "removed", text: "Item 2: Metadata Extraction Add-on - 2,000" },
  { type: "added", text: "Item 2: Metadata Extraction Pro - 2,500" },
  { type: "added", text: "Item 3: Priority Indexing SLA - 500" },
  { type: "removed", text: "Subtotal: 10,000" },
  { type: "added", text: "Subtotal: 11,000" },
  { type: "removed", text: "Tax (15%): 1,500" },
  { type: "added", text: "Tax (GST 18%): 1,500" },
  { type: "removed", text: "Total amount: 11,500" },
  { type: "added", text: "Total amount: 12,500" },
  { type: "unchanged", text: "Payment terms: Net 15 days" },
];

export const compareHandlers = [
  http.get("/api/documents/:id/compare", () =>
    HttpResponse.json({ lines: compareLines }),
  ),
];
