import axios from "axios";
import {
  File,
  FileCode,
  FileSpreadsheet,
  FileText,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router";
import { EmptyState, ErrorState } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getDocumentExtension,
  getDocumentSizeBytes,
} from "@/features/dashboard/fileStats";
import StatusBadge from "@/features/documents/StatusBadge";
import { useDocuments } from "@/features/documents/hooks";
import { formatBytes, formatDate } from "@/lib/format";

const EXTENSION_ICONS: Record<string, LucideIcon> = {
  PDF: FileText,
  DOCX: FileText,
  XLSX: FileSpreadsheet,
  MD: FileCode,
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Failed to load recent documents";
}

export default function RecentDocuments() {
  const { data, isLoading, isError, error, refetch } = useDocuments({
    page: 0,
    size: 5,
    sort: "createdAt,desc",
  });

  const documents = data?.content ?? [];

  return (
    <Card className="h-full">
      <CardHeader className="border-b">
        <CardTitle>Recent uploads</CardTitle>
        <CardAction>
          <Link
            to="/documents"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            View all
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 py-1"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 rounded-lg" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <ErrorState
            message={getErrorMessage(error)}
            onRetry={() => refetch()}
          />
        )}

        {!isLoading && !isError && documents.length === 0 && (
          <EmptyState title="No documents yet" />
        )}

        {!isLoading && !isError && documents.length > 0 && (
          <div className="divide-y divide-border">
            {documents.map((doc) => {
              const ext = getDocumentExtension(doc.name);
              const Icon = EXTENSION_ICONS[ext] ?? File;
              const sizeBytes = getDocumentSizeBytes(doc);

              return (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-zinc-50 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/documents/${doc.id}`}
                          className="truncate text-sm font-medium hover:underline"
                        >
                          {doc.name}
                        </Link>
                        <Badge
                          variant="secondary"
                          className="h-4 px-1.5 text-[10px] font-medium"
                        >
                          {ext}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatBytes(sizeBytes)} · {formatDate(doc.createdAt)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={doc.status} />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
