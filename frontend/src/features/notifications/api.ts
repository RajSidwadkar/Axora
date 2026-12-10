import apiClient from "@/api/client";
import type { Notification } from "@/types";

export async function getNotifications(): Promise<Notification[]> {
  const response = await apiClient.get<Notification[]>("/notifications");
  return response.data;
}

export async function markRead(id: number): Promise<Notification> {
  const response = await apiClient.patch<Notification>(
    `/notifications/${id}/read`,
  );
  return response.data;
}

export async function markAllRead(): Promise<void> {
  await apiClient.post("/notifications/read-all");
}
