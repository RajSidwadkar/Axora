import axios from "axios";
import { Link } from "react-router";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import StatusBadge from "@/features/documents/StatusBadge";
import { useDocuments } from "@/features/documents/hooks";
import { formatDate } from "@/lib/format";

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
    <Card>
      <CardHeader>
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
        {isLoading && <LoadingState label="Loading recent uploads..." />}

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
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <Link
                  to={`/documents/${doc.id}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
                >
                  {doc.name}
                </Link>
                <div className="flex shrink-0 items-center gap-3">
                  <StatusBadge status={doc.status} />
                  <span className="text-xs text-muted-foreground">
                    {formatDate(doc.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
