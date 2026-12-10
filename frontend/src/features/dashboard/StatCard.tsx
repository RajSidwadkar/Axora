import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  subtitle?: string;
  badge?: ReactNode;
  to?: string;
  iconClassName?: string;
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  subtitle,
  badge,
  to,
  iconClassName,
}: StatCardProps) {
  const card = (
    <Card
      className={cn(
        "h-full transition-colors",
        to && "hover:ring-foreground/25",
      )}
    >
      <CardContent className="flex h-full flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-3xl font-semibold tracking-tight tabular-nums">
              {value}
            </p>
          </div>
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-zinc-50 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
            <Icon className={cn("size-5", iconClassName)} />
          </div>
        </div>
        {(subtitle || badge) && (
          <div className="flex items-center justify-between gap-2">
            {subtitle ? (
              <span className="text-xs text-muted-foreground">{subtitle}</span>
            ) : (
              <span />
            )}
            {badge}
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (to) {
    return (
      <Link to={to} className="block h-full">
        {card}
      </Link>
    );
  }

  return card;
}
