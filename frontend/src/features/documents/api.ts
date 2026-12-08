import apiClient from "@/api/client";
import type { Document, Page } from "@/types";

export interface GetDocumentsParams {
  page: number;
  size: number;
  status?: string;
  sort?: string;
  q?: string;
}

export async function getDocuments(
  params: GetDocumentsParams,
): Promise<Page<Document>> {
  const response = await apiClient.get<Page<Document>>("/documents", {
    params,
  });
  return response.data;
}
