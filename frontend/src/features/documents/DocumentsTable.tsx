import { Link } from "react-router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import StatusBadge from "@/features/documents/StatusBadge";
import { formatDate } from "@/lib/format";
import type { Document } from "@/types";

interface DocumentsTableProps {
  documents: Document[];
}

function formatDocumentType(documentType: string | null): string {
  if (!documentType) {
    return "-";
  }
  return (
    documentType.charAt(0).toUpperCase() + documentType.slice(1).toLowerCase()
  );
}

export default function DocumentsTable({ documents }: DocumentsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {documents.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={4}
              className="h-24 text-center text-muted-foreground"
            >
              No documents found.
            </TableCell>
          </TableRow>
        ) : (
          documents.map((doc) => (
            <TableRow key={doc.id}>
              <TableCell className="font-medium">
                <Link to={`/documents/${doc.id}`} className="hover:underline">
                  {doc.name}
                </Link>
              </TableCell>
              <TableCell>{formatDocumentType(doc.documentType)}</TableCell>
              <TableCell>
                <StatusBadge status={doc.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(doc.updatedAt)}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
