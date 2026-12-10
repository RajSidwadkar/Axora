import { adminHandlers } from "@/mocks/handlers/admin";
import { authHandlers } from "@/mocks/handlers/auth";
import { collectionHandlers } from "@/mocks/handlers/collections";
import { compareHandlers } from "@/mocks/handlers/compare";
import { dashboardHandlers } from "@/mocks/handlers/dashboard";
import { documentHandlers } from "@/mocks/handlers/documents";
import { notificationHandlers } from "@/mocks/handlers/notifications";

export const handlers = [
  ...authHandlers,
  ...documentHandlers,
  ...collectionHandlers,
  ...adminHandlers,
  ...dashboardHandlers,
  ...notificationHandlers,
  ...compareHandlers,
];
