import { useState, type FormEvent } from "react";
import axios from "axios";
import { Download, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/features/documents/StatusBadge";
import { downloadDocument } from "@/features/documents/api";
import {
  useDeleteDocument,
  useRenameDocument,
} from "@/features/documents/hooks";
import { saveBlob } from "@/lib/download";
import { formatDate } from "@/lib/format";
import type { DocumentDetail } from "@/types";

interface DocumentHeaderProps {
  document: DocumentDetail;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export function DocumentHeader({ document }: DocumentHeaderProps) {
  const navigate = useNavigate();
  const renameMutation = useRenameDocument();
  const deleteMutation = useDeleteDocument();

  const [isDownloading, setIsDownloading] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [name, setName] = useState(document.name);
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function handleDownload() {
    setIsDownloading(true);
    try {
      const blob = await downloadDocument(document.id);
      saveBlob(blob, document.name);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to download document"));
    } finally {
      setIsDownloading(false);
    }
  }

  function handleOpenRename() {
    setName(document.name);
    setRenameOpen(true);
  }

  function handleRenameSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    renameMutation.mutate(
      { id: document.id, name: trimmed },
      {
        onSuccess: () => {
          toast.success("Document renamed");
          setRenameOpen(false);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, "Failed to rename document"));
        },
      },
    );
  }

  function handleDelete() {
    deleteMutation.mutate(document.id, {
      onSuccess: () => {
        toast.success("Document deleted");
        setDeleteOpen(false);
        navigate("/documents");
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, "Failed to delete document"));
      },
    });
  }

  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            {document.name}
          </h1>
          <StatusBadge status={document.status} />
        </div>
        <p className="text-sm text-muted-foreground">
          Updated {formatDate(document.updatedAt)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          disabled={isDownloading}
          onClick={() => void handleDownload()}
        >
          <Download />
          Download
        </Button>
        <Button variant="outline" onClick={handleOpenRename}>
          <Pencil />
          Rename
        </Button>
        <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
          <Trash2 />
          Delete
        </Button>
      </div>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename document</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRenameSubmit} className="space-y-4">
            <Input
              aria-label="Document name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={renameMutation.isPending}
              autoFocus
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={renameMutation.isPending}
                onClick={() => setRenameOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!name.trim() || renameMutation.isPending}
              >
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete document</DialogTitle>
            <DialogDescription>
              Delete this document? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleteMutation.isPending}
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default DocumentHeader;
