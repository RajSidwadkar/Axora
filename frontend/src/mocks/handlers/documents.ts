import { delay, http, HttpResponse } from "msw";
import { mockDocuments, mockTags, tagsByDocument } from "@/mocks/data";
import type { Document, DocumentDetail, Page } from "@/types";

function findDocument(idParam: string): Document | undefined {
  const id = Number(idParam);
  return mockDocuments.find((doc) => doc.id === id);
}

function buildDocumentDetail(doc: Document): DocumentDetail {
  const createdMs = Date.parse(doc.createdAt);
  const v1CreatedAt = new Date(createdMs).toISOString();
  const v2CreatedAt = new Date(createdMs + 2 * 60 * 1000).toISOString();

  return {
    ...doc,
    versions: [
      {
        id: doc.id * 10 + 2,
        versionNumber: 2,
        fileSize: 245_760 + doc.id * 1024,
        fileHash: `sha256-v2-${doc.id.toString().padStart(4, "0")}`,
        createdAt: v2CreatedAt,
      },
      {
        id: doc.id * 10 + 1,
        versionNumber: 1,
        fileSize: 212_480 + doc.id * 1024,
        fileHash: `sha256-v1-${doc.id.toString().padStart(4, "0")}`,
        createdAt: v1CreatedAt,
      },
    ],
    metadata: [
      {
        id: doc.id * 100 + 1,
        key: "date",
        value: doc.createdAt.slice(0, 10),
        source: "regex",
        confidence: 0.94,
      },
      {
        id: doc.id * 100 + 2,
        key: "organization",
        value: "Axora Technologies Pvt Ltd",
        source: "spacy",
        confidence: 0.87,
      },
      {
        id: doc.id * 100 + 3,
        key: "email",
        value: "records@axora.io",
        source: "regex",
        confidence: 0.98,
      },
      {
        id: doc.id * 100 + 4,
        key: "amount",
        value: "₹48,500.00",
        source: "regex",
        confidence: 0.76,
      },
    ],
    tags: tagsByDocument[doc.id] ?? [],
  };
}

function createTextResponse(idParam: string) {
  const doc = findDocument(idParam);
  if (!doc) {
    return HttpResponse.json(
      { message: "Document not found" },
      { status: 404 },
    );
  }
  const blob = new Blob([`Mock content for ${doc.name}`], {
    type: "text/plain",
  });
  return new HttpResponse(blob, {
    status: 200,
    headers: { "Content-Type": "text/plain" },
  });
}

export const documentHandlers = [
  http.get("/api/documents", async ({ request }) => {
    await delay(400);
    const url = new URL(request.url);
    const page = Math.max(0, Number(url.searchParams.get("page") ?? 0) || 0);
    const size = Math.max(1, Number(url.searchParams.get("size") ?? 10) || 10);
    const status = url.searchParams.get("status");
    const q = url.searchParams.get("q")?.trim().toLowerCase() ?? "";
    const sort = url.searchParams.get("sort") ?? "createdAt,desc";

    const filtered = mockDocuments.filter((doc) => {
      if (status && doc.status !== status) {
        return false;
      }
      if (q && !doc.name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sort === "createdAt,asc") {
        return Date.parse(a.createdAt) - Date.parse(b.createdAt);
      }
      if (sort === "name,asc") {
        return a.name.localeCompare(b.name);
      }
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });

    const totalElements = filtered.length;
    const totalPages = Math.ceil(totalElements / size);
    const content = filtered.slice(page * size, (page + 1) * size);

    const result: Page<Document> = {
      content,
      number: page,
      size,
      totalElements,
      totalPages,
    };

    return HttpResponse.json(result);
  }),

  http.post("/api/documents", async ({ request }) => {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return HttpResponse.json(
        { message: "File is required" },
        { status: 400 },
      );
    }

    const nextId =
      mockDocuments.reduce((max, doc) => Math.max(max, doc.id), 0) + 1;
    const now = new Date().toISOString();
    const newDocument: Document = {
      id: nextId,
      name: file.name,
      documentType: null,
      status: "PROCESSING",
      createdAt: now,
      updatedAt: now,
    };

    mockDocuments.unshift(newDocument);

    setTimeout(() => {
      const target = mockDocuments.find((doc) => doc.id === newDocument.id);
      if (target) {
        target.status = "READY";
        target.documentType = "other";
        target.updatedAt = new Date().toISOString();
      }
    }, 6000);

    return HttpResponse.json(newDocument, { status: 201 });
  }),

  http.get<{ id: string }>("/api/documents/:id", ({ params }) => {
    const doc = findDocument(params.id);
    if (!doc) {
      return HttpResponse.json(
        { message: "Document not found" },
        { status: 404 },
      );
    }
    return HttpResponse.json(buildDocumentDetail(doc));
  }),

  http.patch<{ id: string }, { name: string }>(
    "/api/documents/:id",
    async ({ params, request }) => {
      const doc = findDocument(params.id);
      if (!doc) {
        return HttpResponse.json(
          { message: "Document not found" },
          { status: 404 },
        );
      }
      const { name } = await request.json();
      doc.name = name;
      doc.updatedAt = new Date().toISOString();
      return HttpResponse.json(doc);
    },
  ),

  http.delete<{ id: string }>("/api/documents/:id", ({ params }) => {
    const id = Number(params.id);
    const index = mockDocuments.findIndex((doc) => doc.id === id);
    if (index === -1) {
      return HttpResponse.json(
        { message: "Document not found" },
        { status: 404 },
      );
    }
    mockDocuments.splice(index, 1);
    delete tagsByDocument[id];
    return new HttpResponse(null, { status: 204 });
  }),

  http.get<{ id: string }>("/api/documents/:id/download", ({ params }) =>
    createTextResponse(params.id),
  ),

  http.get<{ id: string }>("/api/documents/:id/preview", ({ params }) =>
    createTextResponse(params.id),
  ),

  http.put<{ id: string }, { tagIds: number[] }>(
    "/api/documents/:id/tags",
    async ({ params, request }) => {
      const doc = findDocument(params.id);
      if (!doc) {
        return HttpResponse.json(
          { message: "Document not found" },
          { status: 404 },
        );
      }
      const { tagIds } = await request.json();
      tagsByDocument[doc.id] = mockTags.filter((tag) =>
        tagIds.includes(tag.id),
      );
      return HttpResponse.json(buildDocumentDetail(doc));
    },
  ),
];
