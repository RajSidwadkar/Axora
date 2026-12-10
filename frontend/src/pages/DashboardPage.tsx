import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle,
  FileText,
  FolderOpen,
  Loader,
  Upload,
} from "lucide-react";
import { Link } from "react-router";
import { EmptyState, ErrorState } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuditLogs } from "@/features/admin/hooks";
import RecentDocuments from "@/features/dashboard/RecentDocuments";
import StatCard from "@/features/dashboard/StatCard";
import StatusBreakdown from "@/features/dashboard/StatusBreakdown";
import { useDashboardStats } from "@/features/dashboard/hooks";
import UploadDialog from "@/features/documents/UploadDialog";
import { useDocuments } from "@/features/documents/hooks";
import { formatBytes, formatDate } from "@/lib/format";
import { useAuthStore } from "@/store/authStore";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Failed to load dashboard";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-8 w-16" />
                </div>
                <Skeleton className="size-10 rounded-lg" />
              </div>
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b">
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 rounded-lg" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <Skeleton className="h-5 w-44" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-2.5 w-full rounded-full" />
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-4 w-full" />
              ))}
            </div>
            <div className="border-t pt-4 space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="border-b">
              <Skeleton className="h-5 w-36" />
            </CardHeader>
            <CardContent className="space-y-3">
              {Array.from({ length: 3 }).map((__, rowIndex) => (
                <Skeleton key={rowIndex} className="h-10 w-full" />
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [uploadOpen, setUploadOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const { data, isLoading, isError, error, refetch } = useDashboardStats();
  const auditQuery = useAuditLogs(0, 5);
  const recentActivityDocs = useDocuments({
    page: 0,
    size: 5,
    sort: "updatedAt,desc",
  });

  const readyPercent =
    data && data.total > 0 ? Math.round((data.ready / data.total) * 100) : 0;

  const auditItems = auditQuery.data?.content ?? [];
  const fallbackDocs = recentActivityDocs.data?.content ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {user?.name ? `Welcome back, ${user.name}` : "Welcome back"}
          </h1>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live overview · updates every 10s</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" render={<Link to="/collections" />}>
            <FolderOpen />
            Collections
          </Button>
          <Button onClick={() => setUploadOpen(true)}>
            <Upload />
            Upload
          </Button>
        </div>
      </div>

      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUploaded={() => {
          void queryClient.invalidateQueries({ queryKey: ["documents"] });
          void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
          void queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
        }}
      />

      {isLoading && <DashboardSkeleton />}

      {isError && (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total documents"
              value={data.total}
              icon={FileText}
              subtitle={`${formatBytes(data.totalStorageBytes)} used`}
            />
            <StatCard
              label="Ready"
              value={data.ready}
              icon={CheckCircle}
              to="/documents?status=READY"
              subtitle="View ready files"
              badge={
                <Badge variant="secondary" className="font-medium tabular-nums">
                  {readyPercent}% available
                </Badge>
              }
            />
            <StatCard
              label="Processing"
              value={data.processing}
              icon={Loader}
              to="/documents?status=PROCESSING"
              iconClassName={data.processing > 0 ? "animate-spin" : undefined}
              subtitle={
                data.processing > 0 ? "Pipeline active" : "Queue clear"
              }
              badge={
                data.processing > 0 ? (
                  <Badge
                    variant="outline"
                    className="border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                  >
                    In progress
                  </Badge>
                ) : undefined
              }
            />
            <StatCard
              label="Failed"
              value={data.failed}
              icon={AlertTriangle}
              to="/documents?status=FAILED"
              subtitle={
                data.failed > 0 ? "Inspect failed jobs" : "No failures"
              }
              badge={
                data.failed > 0 ? (
                  <Badge
                    variant="outline"
                    className="border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300"
                  >
                    Needs review
                  </Badge>
                ) : undefined
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RecentDocuments />
            </div>
            <div className="lg:col-span-1">
              <StatusBreakdown stats={data} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="h-full">
              <CardHeader className="border-b">
                <CardTitle>Active collections</CardTitle>
                <CardAction>
                  <Link
                    to="/collections"
                    className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    View all
                  </Link>
                </CardAction>
              </CardHeader>
              <CardContent>
                {data.topCollections.length === 0 ? (
                  <EmptyState title="No collections yet" />
                ) : (
                  <div className="divide-y divide-border">
                    {data.topCollections.map((collection) => (
                      <Link
                        key={collection.id}
                        to="/collections"
                        className="flex items-center justify-between gap-4 py-3 transition-colors first:pt-0 last:pb-0 hover:text-primary"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-zinc-50 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                            <FolderOpen className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {collection.name}
                            </p>
                            <p className="text-xs text-muted-foreground tabular-nums">
                              {collection.documentCount}{" "}
                              {collection.documentCount === 1
                                ? "document"
                                : "documents"}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardHeader className="border-b">
                <CardTitle>Recent activity</CardTitle>
                {user?.role === "ADMIN" && (
                  <CardAction>
                    <Link
                      to="/admin"
                      className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Audit logs
                    </Link>
                  </CardAction>
                )}
              </CardHeader>
              <CardContent>
                {auditQuery.isLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <Skeleton key={index} className="h-10 w-full" />
                    ))}
                  </div>
                ) : auditItems.length > 0 ? (
                  <div className="divide-y divide-border">
                    {auditItems.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-zinc-100 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                            {getInitials(entry.actorName)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {entry.details ?? entry.actorName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {entry.actorName} · {formatDate(entry.timestamp)}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="shrink-0 text-[11px] font-medium"
                        >
                          {entry.action}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : fallbackDocs.length > 0 ? (
                  <div className="divide-y divide-border">
                    {fallbackDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-zinc-100 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                            {getInitials(user?.name ?? "AX")}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {doc.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(doc.updatedAt)}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="shrink-0 text-[11px] font-medium"
                        >
                          {doc.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState title="No recent activity" />
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
