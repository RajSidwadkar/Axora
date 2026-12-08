import apiClient from "@/api/client";
import type { AuditLog, Page, Role, User } from "@/types";

export interface GetAuditLogsParams {
  page: number;
  size: number;
}

export async function getUsers(): Promise<User[]> {
  const response = await apiClient.get<User[]>("/admin/users");
  return response.data;
}

export async function updateUserRole(id: number, role: Role): Promise<User> {
  const response = await apiClient.patch<User>(`/admin/users/${id}/role`, {
    role,
  });
  return response.data;
}

export async function getAuditLogs(
  params: GetAuditLogsParams,
): Promise<Page<AuditLog>> {
  const response = await apiClient.get<Page<AuditLog>>("/admin/audit-logs", {
    params,
  });
  return response.data;
}
