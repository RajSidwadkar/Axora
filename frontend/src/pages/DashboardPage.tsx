import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  AlertTriangle,
  CheckCircle,
  FileText,
  Loader,
  Upload,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import RecentDocuments from "@/features/dashboard/RecentDocuments";
import StatCard from "@/features/dashboard/StatCard";
import StatusBreakdown from "@/features/dashboard/StatusBreakdown";
import { useDashboardStats } from "@/features/dashboard/hooks";
import UploadDialog from "@/features/documents/UploadDialog";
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

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [uploadOpen, setUploadOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const { data, isLoading, isError, error, refetch } = useDashboardStats();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">
          {user?.name ? `Welcome back, ${user.name}` : "Welcome back"}
        </h1>
        <Button onClick={() => setUploadOpen(true)}>
          <Upload />
          Upload
        </Button>
      </div>

      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUploaded={() => {
          void queryClient.invalidateQueries({ queryKey: ["documents"] });
          void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
        }}
      />

      {isLoading && <LoadingState label="Loading dashboard..." />}

      {isError && (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total documents"
              value={data.total}
              icon={FileText}
            />
            <StatCard label="Ready" value={data.ready} icon={CheckCircle} />
            <StatCard
              label="Processing"
              value={data.processing}
              icon={Loader}
            />
            <StatCard
              label="Failed"
              value={data.failed}
              icon={AlertTriangle}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <RecentDocuments />
            <StatusBreakdown stats={data} />
          </div>
        </>
      )}
    </div>
  );
}
