import { http, HttpResponse } from "msw";
import type { Notification } from "@/types";

const notifications: Notification[] = [
  {
    id: 15,
    type: "PROCESSING_COMPLETE",
    message: "Invoice 2026-001.pdf finished processing",
    read: false,
    createdAt: "2026-12-10T13:20:00Z",
  },
  {
    id: 14,
    type: "DUPLICATE_FOUND",
    message: "Possible duplicate found for Contract Alpha.pdf",
    read: false,
    createdAt: "2026-12-10T12:45:00Z",
  },
  {
    id: 13,
    type: "PROCESSING_FAILED",
    message: "Scanned Receipt 09.png failed OCR extraction",
    read: false,
    createdAt: "2026-12-10T11:30:00Z",
  },
  {
    id: 12,
    type: "PROCESSING_COMPLETE",
    message: "Vendor Agreement Q4.pdf finished processing",
    read: false,
    createdAt: "2026-12-10T10:15:00Z",
  },
  {
    id: 11,
    type: "DUPLICATE_FOUND",
    message: "Possible duplicate found for Tax Statement FY26.pdf",
    read: false,
    createdAt: "2026-12-10T09:05:00Z",
  },
  {
    id: 10,
    type: "PROCESSING_COMPLETE",
    message: "Employee Handbook v3.pdf finished processing",
    read: false,
    createdAt: "2026-12-09T18:40:00Z",
  },
  {
    id: 9,
    type: "PROCESSING_FAILED",
    message: "Corrupted Archive.pdf failed validation checks",
    read: true,
    createdAt: "2026-12-09T16:20:00Z",
  },
  {
    id: 8,
    type: "PROCESSING_COMPLETE",
    message: "Board Minutes Nov 2026.pdf finished processing",
    read: true,
    createdAt: "2026-12-09T14:10:00Z",
  },
  {
    id: 7,
    type: "DUPLICATE_FOUND",
    message: "Possible duplicate found for NDA Acme Corp.pdf",
    read: true,
    createdAt: "2026-12-09T11:55:00Z",
  },
  {
    id: 6,
    type: "PROCESSING_COMPLETE",
    message: "Purchase Order 8842.pdf finished processing",
    read: true,
    createdAt: "2026-12-08T17:30:00Z",
  },
  {
    id: 5,
    type: "PROCESSING_COMPLETE",
    message: "Compliance Audit Report.pdf finished processing",
    read: true,
    createdAt: "2026-12-08T15:05:00Z",
  },
  {
    id: 4,
    type: "PROCESSING_FAILED",
    message: "Encrypted Statement.pdf failed metadata extraction",
    read: true,
    createdAt: "2026-12-08T10:50:00Z",
  },
  {
    id: 3,
    type: "PROCESSING_COMPLETE",
    message: "Lease Renewal 2027.pdf finished processing",
    read: true,
    createdAt: "2026-12-07T16:15:00Z",
  },
  {
    id: 2,
    type: "DUPLICATE_FOUND",
    message: "Possible duplicate found for Invoice 2025-412.pdf",
    read: true,
    createdAt: "2026-12-07T12:00:00Z",
  },
  {
    id: 1,
    type: "PROCESSING_COMPLETE",
    message: "Insurance Policy Summary.pdf finished processing",
    read: true,
    createdAt: "2026-12-06T09:30:00Z",
  },
];

export const notificationHandlers = [
  http.get("/api/notifications", () => HttpResponse.json(notifications)),

  http.patch<{ id: string }>("/api/notifications/:id/read", ({ params }) => {
    const id = Number(params.id);
    const notification = notifications.find((item) => item.id === id);
    if (!notification) {
      return HttpResponse.json(
        { message: "Notification not found" },
        { status: 404 },
      );
    }
    notification.read = true;
    return HttpResponse.json(notification);
  }),

  http.post("/api/notifications/read-all", () => {
    for (const notification of notifications) {
      notification.read = true;
    }
    return new HttpResponse(null, { status: 204 });
  }),
];
