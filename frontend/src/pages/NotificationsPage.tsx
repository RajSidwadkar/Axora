import axios from "axios";
import { AlertTriangle, CheckCircle, Copy, type LucideIcon } from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useMarkAllRead,
  useMarkRead,
  useNotifications,
} from "@/features/notifications/hooks";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { NotificationType } from "@/types";

const TYPE_CONFIG: Record<
  NotificationType,
  { icon: LucideIcon; colorClass: string }
> = {
  PROCESSING_COMPLETE: {
    icon: CheckCircle,
    colorClass: "text-green-600 dark:text-green-400",
  },
  PROCESSING_FAILED: {
    icon: AlertTriangle,
    colorClass: "text-red-600 dark:text-red-400",
  },
  DUPLICATE_FOUND: {
    icon: Copy,
    colorClass: "text-blue-600 dark:text-blue-400",
  },
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Failed to load notifications";
}

export default function NotificationsPage() {
  const { data, isLoading, isError, error, refetch } = useNotifications();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const notifications = data ?? [];
  const hasUnread = notifications.some((item) => !item.read);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
        <Button
          variant="outline"
          disabled={!hasUnread || markAllRead.isPending}
          onClick={() => markAllRead.mutate()}
        >
          Mark all as read
        </Button>
      </div>

      {isLoading && <LoadingState label="Loading notifications..." />}

      {isError && (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && notifications.length === 0 && (
        <EmptyState title="No notifications" />
      )}

      {!isLoading && !isError && notifications.length > 0 && (
        <Card className="divide-y divide-border py-0">
          {notifications.map((notification) => {
            const { icon: Icon, colorClass } = TYPE_CONFIG[notification.type];
            const unread = !notification.read;

            return (
              <button
                key={notification.id}
                type="button"
                onClick={() => {
                  if (unread) {
                    markRead.mutate(notification.id);
                  }
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors",
                  unread
                    ? "cursor-pointer bg-muted/40 hover:bg-muted/70"
                    : "cursor-default",
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon className={cn("size-5 shrink-0", colorClass)} />
                  <p
                    className={cn(
                      "truncate text-sm",
                      unread ? "font-medium text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {notification.message}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {formatDate(notification.createdAt)}
                  </span>
                  {unread && (
                    <span
                      aria-label="Unread"
                      className="size-2 shrink-0 rounded-full bg-blue-500"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </Card>
      )}
    </div>
  );
}
