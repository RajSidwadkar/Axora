import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DocumentStatus } from "@/types";

interface StatusBadgeProps {
  status: DocumentStatus;
}

const BLUE_BADGE_CLASS =
  "border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300";

const GRAY_BADGE_CLASS =
  "border-gray-200 bg-gray-100 text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300";

const STATUS_CONFIG: Record<
  DocumentStatus,
  { label: string; className: string }
> = {
  READY: {
    label: "Ready",
    className:
      "border-green-200 bg-green-100 text-green-800 dark:border-green-800 dark:bg-green-950/60 dark:text-green-300",
  },
  PROCESSING: {
    label: "Processing",
    className: BLUE_BADGE_CLASS,
  },
  UPLOADING: {
    label: "Uploading",
    className: BLUE_BADGE_CLASS,
  },
  FAILED: {
    label: "Failed",
    className:
      "border-red-200 bg-red-100 text-red-800 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300",
  },
  ARCHIVED: {
    label: "Archived",
    className: GRAY_BADGE_CLASS,
  },
  DELETED: {
    label: "Deleted",
    className: GRAY_BADGE_CLASS,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, className } = STATUS_CONFIG[status];

  return (
    <Badge variant="outline" className={cn(className)}>
      {label}
    </Badge>
  );
}

export default StatusBadge;
