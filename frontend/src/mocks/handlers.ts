import { adminHandlers } from "@/mocks/handlers/admin";
import { authHandlers } from "@/mocks/handlers/auth";
import { collectionHandlers } from "@/mocks/handlers/collections";
import { documentHandlers } from "@/mocks/handlers/documents";

export const handlers = [
  ...authHandlers,
  ...documentHandlers,
  ...collectionHandlers,
  ...adminHandlers,
];
