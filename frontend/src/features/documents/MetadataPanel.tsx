import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPercent } from "@/lib/format";
import type { DocumentMetadata } from "@/types";

interface MetadataPanelProps {
  metadata: DocumentMetadata[];
}

export default function MetadataPanel({ metadata }: MetadataPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Extracted metadata</CardTitle>
      </CardHeader>
      <CardContent>
        {metadata.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No metadata extracted yet
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Key</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Confidence</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metadata.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.key}</TableCell>
                  <TableCell>{item.value}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {item.source}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatPercent(item.confidence)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
