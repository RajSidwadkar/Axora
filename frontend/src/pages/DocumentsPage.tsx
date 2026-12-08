import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Upload } from "lucide-react";
import { useSearchParams } from "react-router";
import Pagination from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import DocumentFilters, {
  type DocumentFiltersValue,
} from "@/features/documents/DocumentFilters";
import DocumentsTable from "@/features/documents/DocumentsTable";
import UploadDialog from "@/features/documents/UploadDialog";
import { useDocuments } from "@/features/documents/hooks";

const PAGE_SIZE = 10;
const DEFAULT_STATUS = "all";
const DEFAULT_SORT = "createdAt,desc";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Failed to load documents";
}

export default function DocumentsPage() {
  const queryClient = useQueryClient();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const status = searchParams.get("status") ?? DEFAULT_STATUS;
  const sort = searchParams.get("sort") ?? DEFAULT_SORT;
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 0 ? rawPage : 0;

  const trimmedQ = q.trim();
  const { data, isLoading, isError, error, refetch } = useDocuments({
    page,
    size: PAGE_SIZE,
    status: status === DEFAULT_STATUS ? undefined : status,
    sort,
    q: trimmedQ || undefined,
  });

  function updateSearchParams(
    next: DocumentFiltersValue & { page: number },
    replace = false,
  ) {
    const params = new URLSearchParams();
    if (next.q) {
      params.set("q", next.q);
    }
    if (next.status && next.status !== DEFAULT_STATUS) {
      params.set("status", next.status);
    }
    if (next.sort && next.sort !== DEFAULT_SORT) {
      params.set("sort", next.sort);
    }
    if (next.page > 0) {
      params.set("page", String(next.page));
    }
    setSearchParams(params, { replace });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
        <Button onClick={() => setUploadOpen(true)}>
          <Upload />
          Upload
        </Button>
      </div>

      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUploaded={() =>
          queryClient.invalidateQueries({ queryKey: ["documents"] })
        }
      />

      <DocumentFilters
        value={{ q, status, sort }}
        onChange={(next) =>
          updateSearchParams({ ...next, page: 0 }, next.q !== q)
        }
      />

      {isLoading && (
        <p className="py-12 text-center text-sm text-muted-foreground">
          Loading documents...
        </p>
      )}

      {isError && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <span>{getErrorMessage(error)}</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}

      {!isLoading && !isError && data && (
        data.content.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No documents found
          </p>
        ) : (
          <div className="space-y-4">
            <DocumentsTable documents={data.content} />
            <Pagination
              page={page}
              totalPages={data.totalPages}
              onChange={(nextPage) =>
                updateSearchParams({ q, status, sort, page: nextPage })
              }
            />
          </div>
        )
      )}
    </div>
  );
}
