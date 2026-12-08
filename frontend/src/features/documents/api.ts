import apiClient from "@/api/client";
import type { Document, DocumentDetail, Page } from "@/types";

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

export async function getDocument(id: number): Promise<DocumentDetail> {
  const response = await apiClient.get<DocumentDetail>(`/documents/${id}`);
  return response.data;
}

export async function renameDocument(
  id: number,
  name: string,
): Promise<Document> {
  const response = await apiClient.patch<Document>(`/documents/${id}`, {
    name,
  });
  return response.data;
}

export async function deleteDocument(id: number): Promise<void> {
  await apiClient.delete(`/documents/${id}`);
}

async function fetchDocumentBlob(
  id: number,
  action: "download" | "preview",
): Promise<Blob> {
  const response = await apiClient.get<Blob>(`/documents/${id}/${action}`, {
    responseType: "blob",
  });
  return response.data;
}

export function downloadDocument(id: number): Promise<Blob> {
  return fetchDocumentBlob(id, "download");
}

export function getPreview(id: number): Promise<Blob> {
  return fetchDocumentBlob(id, "preview");
}
