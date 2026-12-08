import { useState } from "react";
import axios from "axios";
import Pagination from "@/components/Pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuditLogs } from "@/features/admin/hooks";
import { formatDate } from "@/lib/format";

const PAGE_SIZE = 15;

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Failed to load audit logs";
}

export default function AuditLogTable() {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, error } = useAuditLogs(page, PAGE_SIZE);

  if (isLoading) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Loading...
      </p>
    );
  }

  if (isError) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        {getErrorMessage(error)}
      </p>
    );
  }

  const logs = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Actor</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Entity</TableHead>
            <TableHead>Details</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="text-muted-foreground">
                {formatDate(log.timestamp)}
              </TableCell>
              <TableCell className="font-medium">{log.actorName}</TableCell>
              <TableCell>{log.action}</TableCell>
              <TableCell className="text-muted-foreground">
                {log.entityId !== null
                  ? `${log.entityType} #${log.entityId}`
                  : log.entityType}
              </TableCell>
              <TableCell>{log.details ?? "-"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
