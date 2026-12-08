import type { ReactNode } from "react";
import { FolderKanban, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";

interface FeatureHighlight {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: FeatureHighlight[] = [
  {
    icon: Sparkles,
    title: "Automated metadata extraction",
    description:
      "Classify uploads and extract dates, entities, and amounts automatically.",
  },
  {
    icon: FolderKanban,
    title: "Structured collections & versions",
    description:
      "Organize files with tags, version history, and instant full-text filtering.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access & audit trail",
    description:
      "Control workspace permissions and inspect every document action.",
  },
];

function AxoraLogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="28" height="28" rx="7" fill="currentColor" />
      <path
        d="M14 6.5L20.5 20.5H17.6L16.2 17.3H11.8L10.4 20.5H7.5L14 6.5ZM14 11.1L12.6 14.7H15.4L14 11.1Z"
        fill="var(--logo-mark-fg, #ffffff)"
      />
    </svg>
  );
}

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative flex flex-col justify-center bg-white px-6 py-12 text-left sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]"
        />
        <div className="relative mx-auto w-full max-w-[400px] rounded-2xl border border-zinc-200/80 bg-white/95 p-7 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-2.5">
            <AxoraLogoMark className="size-7 text-zinc-950 [--logo-mark-fg:#ffffff]" />
            <span className="text-base font-semibold tracking-tight text-zinc-950">
              Axora
            </span>
          </div>
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>

      <aside className="relative hidden flex-col justify-between overflow-hidden bg-zinc-950 p-12 text-left text-zinc-50 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:36px_36px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.09),transparent_55%)]"
        />

        <div className="relative flex items-center gap-2.5">
          <AxoraLogoMark className="size-7 text-white [--logo-mark-fg:#09090b]" />
          <span className="text-base font-semibold tracking-tight text-white">
            Axora
          </span>
        </div>

        <div className="relative my-auto max-w-md space-y-8">
          <div className="space-y-3">
            <h2 className="text-3xl leading-tight font-semibold tracking-tight text-white">
              Document intelligence, built for calm focus.
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400">
              A single monochrome workspace to ingest, classify, version, and
              audit every critical file across your organization.
            </p>
          </div>

          <div className="space-y-3">
            {FEATURES.map(({ icon: Icon, title: itemTitle, description }) => (
              <div
                key={itemTitle}
                className="flex items-start gap-3.5 rounded-xl border border-zinc-800/90 bg-zinc-900/50 p-4"
              >
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200">
                  <Icon className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-100">
                    {itemTitle}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-zinc-500">
          Axora Document Management
        </p>
      </aside>
    </div>
  );
}
