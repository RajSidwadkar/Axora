import { http, HttpResponse } from "msw";
import { mockDocuments } from "@/mocks/data";
import type { AuditLog, Page, Role, User } from "@/types";

const mockUsers: User[] = [
  { id: 1, name: "Aarav Sharma", email: "aarav.admin@axora.io", role: "ADMIN" },
  { id: 2, name: "Diya Patel", email: "diya.patel@axora.io", role: "USER" },
  { id: 3, name: "Rohan Verma", email: "rohan.verma@axora.io", role: "USER" },
  { id: 4, name: "Meera Nair", email: "meera.nair@axora.io", role: "VIEWER" },
  { id: 5, name: "Vikram Joshi", email: "vikram.admin@axora.io", role: "ADMIN" },
  { id: 6, name: "Ananya Iyer", email: "ananya.iyer@axora.io", role: "USER" },
  { id: 7, name: "Kabir Malhotra", email: "kabir.malhotra@axora.io", role: "VIEWER" },
  { id: 8, name: "Sneha Kulkarni", email: "sneha.kulkarni@axora.io", role: "USER" },
];

const AUDIT_ACTIONS = [
  "LOGIN",
  "UPLOAD",
  "DELETE",
  "RENAME",
  "ROLE_CHANGE",
] as const;

const NOW_MS = Date.now();

function buildAuditEntry(index: number): AuditLog {
  const id = 60 - index;
  const actor = mockUsers[index % mockUsers.length];
  const action = AUDIT_ACTIONS[index % AUDIT_ACTIONS.length];
  const doc = mockDocuments[index % mockDocuments.length];
  const targetUser = mockUsers[(index + 1) % mockUsers.length];
  const timestamp = new Date(NOW_MS - index * 3 * 60 * 60 * 1000).toISOString();

  if (action === "LOGIN") {
    return {
      id,
      actorName: actor.name,
      action,
      entityType: "USER",
      entityId: actor.id,
      timestamp,
      details: `Signed in from ${actor.email}`,
    };
  }

  if (action === "ROLE_CHANGE") {
    return {
      id,
      actorName: "Aarav Sharma",
      action,
      entityType: "USER",
      entityId: targetUser.id,
      timestamp,
      details: `Changed ${targetUser.name} role to ${targetUser.role}`,
    };
  }

  const verb =
    action === "UPLOAD"
      ? "Uploaded"
      : action === "DELETE"
        ? "Deleted"
        : "Renamed";

  return {
    id,
    actorName: actor.name,
    action,
    entityType: "DOCUMENT",
    entityId: doc?.id ?? null,
    timestamp,
    details: `${verb} ${doc?.name ?? "document"}`,
  };
}

const mockAuditLogs: AuditLog[] = Array.from({ length: 60 }, (_, index) =>
  buildAuditEntry(index),
);

export const adminHandlers = [
  http.get("/api/admin/users", () => HttpResponse.json(mockUsers)),

  http.patch<{ id: string }, { role: Role }>(
    "/api/admin/users/:id/role",
    async ({ params, request }) => {
      const user = mockUsers.find((item) => item.id === Number(params.id));
      if (!user) {
        return HttpResponse.json(
          { message: "User not found" },
          { status: 404 },
        );
      }

      const { role } = await request.json();
      user.role = role;

      const nextLogId =
        mockAuditLogs.reduce((max, log) => Math.max(max, log.id), 0) + 1;
      mockAuditLogs.unshift({
        id: nextLogId,
        actorName: "Aarav Sharma",
        action: "ROLE_CHANGE",
        entityType: "USER",
        entityId: user.id,
        timestamp: new Date().toISOString(),
        details: `Changed ${user.name} role to ${role}`,
      });

      return HttpResponse.json(user);
    },
  ),

  http.get("/api/admin/audit-logs", ({ request }) => {
    const url = new URL(request.url);
    const page = Math.max(0, Number(url.searchParams.get("page") ?? 0) || 0);
    const size = Math.max(1, Number(url.searchParams.get("size") ?? 20) || 20);

    const totalElements = mockAuditLogs.length;
    const totalPages = Math.ceil(totalElements / size);
    const content = mockAuditLogs.slice(page * size, (page + 1) * size);

    const result: Page<AuditLog> = {
      content,
      number: page,
      size,
      totalElements,
      totalPages,
    };

    return HttpResponse.json(result);
  }),
];
