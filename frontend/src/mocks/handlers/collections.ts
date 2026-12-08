import { http, HttpResponse } from "msw";
import {
  mockCollections,
  mockDocuments,
  mockTags,
  tagsByDocument,
} from "@/mocks/data";
import type { Collection, Tag } from "@/types";

export const collectionHandlers = [
  http.get("/api/tags", () => HttpResponse.json(mockTags)),

  http.post<never, { name: string }>("/api/tags", async ({ request }) => {
    const { name } = await request.json();
    const nextId = mockTags.reduce((max, tag) => Math.max(max, tag.id), 0) + 1;
    const tag: Tag = { id: nextId, name: name.trim() };
    mockTags.push(tag);
    return HttpResponse.json(tag, { status: 201 });
  }),

  http.delete<{ id: string }>("/api/tags/:id", ({ params }) => {
    const id = Number(params.id);
    const index = mockTags.findIndex((tag) => tag.id === id);
    if (index === -1) {
      return HttpResponse.json({ message: "Tag not found" }, { status: 404 });
    }
    mockTags.splice(index, 1);

    for (const key of Object.keys(tagsByDocument)) {
      const docId = Number(key);
      tagsByDocument[docId] = tagsByDocument[docId].filter(
        (tag) => tag.id !== id,
      );
    }

    return new HttpResponse(null, { status: 204 });
  }),

  http.get("/api/collections", () => HttpResponse.json(mockCollections)),

  http.post<never, { name: string }>(
    "/api/collections",
    async ({ request }) => {
      const { name } = await request.json();
      const nextId =
        mockCollections.reduce((max, col) => Math.max(max, col.id), 0) + 1;
      const collection: Collection = {
        id: nextId,
        name: name.trim(),
        createdAt: new Date().toISOString(),
        documents: [],
      };
      mockCollections.push(collection);
      return HttpResponse.json(collection, { status: 201 });
    },
  ),

  http.post<{ id: string }, { documentId: number }>(
    "/api/collections/:id/documents",
    async ({ params, request }) => {
      const collection = mockCollections.find(
        (col) => col.id === Number(params.id),
      );
      if (!collection) {
        return HttpResponse.json(
          { message: "Collection not found" },
          { status: 404 },
        );
      }

      const { documentId } = await request.json();
      const doc = mockDocuments.find((item) => item.id === documentId);
      if (!doc) {
        return HttpResponse.json(
          { message: "Document not found" },
          { status: 404 },
        );
      }

      if (!collection.documents.some((item) => item.id === documentId)) {
        collection.documents.push(doc);
      }

      return HttpResponse.json(collection);
    },
  ),

  http.delete<{ id: string; documentId: string }>(
    "/api/collections/:id/documents/:documentId",
    ({ params }) => {
      const collection = mockCollections.find(
        (col) => col.id === Number(params.id),
      );
      if (!collection) {
        return HttpResponse.json(
          { message: "Collection not found" },
          { status: 404 },
        );
      }

      const documentId = Number(params.documentId);
      collection.documents = collection.documents.filter(
        (doc) => doc.id !== documentId,
      );

      return new HttpResponse(null, { status: 204 });
    },
  ),
];
