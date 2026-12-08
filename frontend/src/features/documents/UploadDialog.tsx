import { useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import Dropzone from "@/features/documents/Dropzone";
import { uploadDocument } from "@/features/documents/api";
import { cn } from "@/lib/utils";

type UploadStatus = "waiting" | "uploading" | "done" | "failed";

interface UploadItem {
  id: string;
  file: File;
  status: UploadStatus;
  percent: number;
}

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded: () => void;
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Upload failed";
}

export function UploadDialog({
  open,
  onOpenChange,
  onUploaded,
}: UploadDialogProps) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const queueRef = useRef<UploadItem[]>([]);
  const isProcessingRef = useRef(false);

  const isUploading = items.some(
    (item) => item.status === "waiting" || item.status === "uploading",
  );

  function updateItem(id: string, patch: Partial<UploadItem>) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  async function processQueue() {
    if (isProcessingRef.current) {
      return;
    }
    isProcessingRef.current = true;

    try {
      while (queueRef.current.length > 0) {
        const next = queueRef.current.shift();
        if (!next) {
          continue;
        }

        updateItem(next.id, { status: "uploading", percent: 0 });

        try {
          await uploadDocument(next.file, (percent) => {
            updateItem(next.id, { percent });
          });
          updateItem(next.id, { status: "done", percent: 100 });
          onUploaded();
        } catch (error) {
          updateItem(next.id, { status: "failed" });
          toast.error(
            `Failed to upload ${next.file.name}: ${getErrorMessage(error)}`,
          );
        }
      }
    } finally {
      isProcessingRef.current = false;
    }
  }

  function handleFiles(files: File[]) {
    const newItems: UploadItem[] = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      status: "waiting",
      percent: 0,
    }));

    setItems((prev) => [...prev, ...newItems]);
    queueRef.current.push(...newItems);
    void processQueue();
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && isUploading) {
      return;
    }
    if (!nextOpen) {
      queueRef.current = [];
      setItems([]);
    }
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={!isUploading} className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload documents</DialogTitle>
        </DialogHeader>

        <Dropzone onFiles={handleFiles} />

        {items.length > 0 && (
          <div className="max-h-60 space-y-2 overflow-y-auto">
            {items.map((item) => (
              <div key={item.id} className="space-y-1.5 rounded-lg border p-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{item.file.name}</span>
                  <span
                    className={cn(
                      "shrink-0 text-xs capitalize",
                      item.status === "failed"
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {item.status}
                  </span>
                </div>
                <Progress value={item.percent} aria-label={item.file.name} />
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            disabled={isUploading}
            onClick={() => handleOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default UploadDialog;
