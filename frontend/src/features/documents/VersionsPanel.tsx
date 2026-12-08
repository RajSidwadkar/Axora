import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatBytes, formatDate } from "@/lib/format";
import type { DocumentVersion } from "@/types";

interface VersionsPanelProps {
  versions: DocumentVersion[];
}

export default function VersionsPanel({ versions }: VersionsPanelProps) {
  const sorted = [...versions].sort(
    (a, b) => b.versionNumber - a.versionNumber,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Versions</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Version</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Hash</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((version) => (
              <TableRow key={version.id}>
                <TableCell className="font-medium">
                  {`v${version.versionNumber}`}
                </TableCell>
                <TableCell>{formatBytes(version.fileSize)}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {version.fileHash.slice(0, 8)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(version.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
