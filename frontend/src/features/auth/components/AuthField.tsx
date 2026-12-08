import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertCircle, Eye, EyeOff, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface AuthFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  isPassword?: boolean;
  labelRight?: ReactNode;
  children?: ReactNode;
}

export default function AuthField({
  id,
  label,
  icon: Icon,
  error,
  isPassword = false,
  labelRight,
  children,
  className,
  type,
  ...inputProps
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const resolvedType = isPassword ? (visible ? "text" : "password") : type;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-xs font-medium text-zinc-700">
          {label}
        </Label>
        {labelRight}
      </div>
      <div className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
        <Input
          id={id}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          className={cn(
            "h-10 border-zinc-200 bg-white pl-9 text-sm text-zinc-950 placeholder:text-zinc-400 focus-visible:border-zinc-950 focus-visible:ring-2 focus-visible:ring-zinc-950/15",
            isPassword ? "pr-10" : "pr-3",
            error &&
              "border-red-500 focus-visible:border-red-600 focus-visible:ring-red-500/15",
            className,
          )}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-zinc-400 transition-colors hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
          >
            {visible ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        )}
      </div>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 pt-0.5 text-xs text-red-600">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
