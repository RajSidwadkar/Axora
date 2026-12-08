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

export async function uploadDocument(
  file: File,
  onProgress: (percent: number) => void,
): Promise<Document> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post<Document>("/documents", formData, {
    onUploadProgress: (event) => {
      if (event.total) {
        onProgress(Math.round((event.loaded * 100) / event.total));
      }
    },
  });

  return response.data;
}
