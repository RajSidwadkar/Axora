import { EmptyState } from "@/components/states";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export default function StatusBreakdown({ stats }: StatusBreakdownProps) {
  const remainder = Math.max(
    0,
    stats.total - stats.ready - stats.processing - stats.failed,
  );

  const segments: Segment[] = [
    { label: "Ready", count: stats.ready, colorClass: "bg-green-500" },
    { label: "Processing", count: stats.processing, colorClass: "bg-blue-500" },
    { label: "Failed", count: stats.failed, colorClass: "bg-red-500" },
    { label: "Other", count: remainder, colorClass: "bg-gray-400" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        {stats.total === 0 ? (
          <EmptyState title="No data" />
        ) : (
          <div className="space-y-4">
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
              {segments
                .filter((segment) => segment.count > 0)
                .map((segment) => (
                  <div
                    key={segment.label}
                    className={cn("h-full transition-all", segment.colorClass)}
                    style={{ width: `${(segment.count / stats.total) * 100}%` }}
                    title={`${segment.label}: ${segment.count}`}
                  />
                ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {segments.map((segment) => (
                <div key={segment.label} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-2.5 shrink-0 rounded-full",
                      segment.colorClass,
                    )}
                  />
                  <span className="text-muted-foreground">{segment.label}</span>
                  <span className="font-medium tabular-nums">
                    {segment.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
