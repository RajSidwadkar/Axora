import { EmptyState } from "@/components/states";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DashboardStats } from "@/types";

interface StatusBreakdownProps {
  stats: DashboardStats;
}

interface Segment {
  label: string;
  count: number;
  colorClass: string;
}

function formatPercentShare(count: number, total: number): string {
  if (total <= 0) {
    return "0%";
  }
  return `${Math.round((count / total) * 100)}%`;
}

export default function StatusBreakdown({ stats }: StatusBreakdownProps) {
  const remainder = Math.max(
    0,
    stats.total - stats.ready - stats.processing - stats.failed,
  );

  const segments: Segment[] = [
    { label: "Ready", count: stats.ready, colorClass: "bg-emerald-500" },
    { label: "Processing", count: stats.processing, colorClass: "bg-blue-500" },
    { label: "Failed", count: stats.failed, colorClass: "bg-red-500" },
    ...(remainder > 0
      ? [{ label: "Other", count: remainder, colorClass: "bg-zinc-400" }]
      : []),
  ];

  const quotaPercent =
    stats.storageQuotaBytes > 0
      ? Math.min(
          100,
          Math.round((stats.totalStorageBytes / stats.storageQuotaBytes) * 100),
        )
      : 0;

  return (
    <Card className="h-full">
      <CardHeader className="border-b">
        <CardTitle>Document health &amp; storage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Status breakdown</span>
            <span className="tabular-nums">{stats.total} total</span>
          </div>

          {stats.total === 0 ? (
            <EmptyState title="No data" />
          ) : (
            <>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                {segments
                  .filter((segment) => segment.count > 0)
                  .map((segment) => (
                    <div
                      key={segment.label}
                      className={cn("h-full transition-all", segment.colorClass)}
                      style={{
                        width: `${(segment.count / stats.total) * 100}%`,
                      }}
                      title={`${segment.label}: ${segment.count}`}
                    />
                  ))}
              </div>

              <div className="space-y-2">
                {segments.map((segment) => (
                  <div
                    key={segment.label}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          segment.colorClass,
                        )}
                      />
                      <span className="text-muted-foreground">
                        {segment.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-medium">{segment.count}</span>
                      <span className="w-10 text-right text-xs text-muted-foreground">
                        {formatPercentShare(segment.count, stats.total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="border-t border-border pt-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">
                Storage quota
              </span>
              <span className="font-medium tabular-nums">
                {formatBytes(stats.totalStorageBytes)} /{" "}
                {formatBytes(stats.storageQuotaBytes)}
              </span>
            </div>
            <Progress value={quotaPercent} aria-label="Storage quota used" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              By file type
            </p>
            {stats.byFileType.length === 0 ? (
              <p className="text-xs text-muted-foreground">No files yet</p>
            ) : (
              <div className="space-y-2">
                {stats.byFileType.map((item) => (
                  <div
                    key={item.type}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="inline-flex min-w-11 justify-center rounded border border-border bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                        {item.type}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {item.count} {item.count === 1 ? "file" : "files"}
                      </span>
                    </div>
                    <span className="text-xs font-medium tabular-nums">
                      {formatBytes(item.bytes)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
