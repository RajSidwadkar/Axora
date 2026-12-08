import apiClient from "@/api/client";
import type { Collection, DocumentDetail, Tag } from "@/types";

export async function getTags(): Promise<Tag[]> {
  const response = await apiClient.get<Tag[]>("/tags");
  return response.data;
}

export async function createTag(name: string): Promise<Tag> {
  const response = await apiClient.post<Tag>("/tags", { name });
  return response.data;
}

export async function deleteTag(id: number): Promise<void> {
  await apiClient.delete(`/tags/${id}`);
}

export async function getCollections(): Promise<Collection[]> {
  const response = await apiClient.get<Collection[]>("/collections");
  return response.data;
}

export async function createCollection(name: string): Promise<Collection> {
  const response = await apiClient.post<Collection>("/collections", { name });
  return response.data;
}

export async function addToCollection(
  collectionId: number,
  documentId: number,
): Promise<Collection> {
  const response = await apiClient.post<Collection>(
    `/collections/${collectionId}/documents`,
    { documentId },
  );
  return response.data;
}

export async function removeFromCollection(
  collectionId: number,
  documentId: number,
): Promise<void> {
  await apiClient.delete(`/collections/${collectionId}/documents/${documentId}`);
}

export async function setDocumentTags(
  documentId: number,
  tagIds: number[],
): Promise<DocumentDetail> {
  const response = await apiClient.put<DocumentDetail>(
    `/documents/${documentId}/tags`,
    { tagIds },
  );
  return response.data;
}
