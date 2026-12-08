import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPreview } from "@/features/documents/api";

interface PreviewPanelProps {
  documentId: number;
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Failed to load preview";
}

export default function PreviewPanel({ documentId }: PreviewPanelProps) {
  const {
    data: blob,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["preview", documentId],
    queryFn: () => getPreview(documentId),
    enabled: Number.isInteger(documentId) && documentId > 0,
  });

  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [textContent, setTextContent] = useState<string>("");

  const mimeType = blob?.type.split(";")[0].trim().toLowerCase() ?? "";

  useEffect(() => {
    if (!blob) {
      return;
    }

    const url = URL.createObjectURL(blob);
    let cancelled = false;

    void Promise.resolve().then(() => {
      if (!cancelled) {
        setObjectUrl(url);
      }
    });

    if (mimeType.startsWith("text/")) {
      void blob.text().then((text) => {
        if (!cancelled) {
          setTextContent(text);
        }
      });
    }

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [blob, mimeType]);

  function renderPreview() {
    if (isLoading) {
      return (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Loading preview...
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

    if (!blob) {
      return null;
    }

    if (mimeType === "application/pdf") {
      return objectUrl ? (
        <iframe
          src={objectUrl}
          title="Document preview"
          className="h-[600px] w-full rounded-md border"
        />
      ) : null;
    }

    if (mimeType.startsWith("image/")) {
      return objectUrl ? (
        <img
          src={objectUrl}
          alt="Document preview"
          className="max-w-full rounded-md"
        />
      ) : null;
    }

    if (mimeType.startsWith("text/")) {
      return (
        <pre className="max-h-[600px] overflow-auto rounded-md bg-muted p-4 text-xs whitespace-pre-wrap">
          {textContent}
        </pre>
      );
    }

    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Preview is not available for this file type
      </p>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preview</CardTitle>
      </CardHeader>
      <CardContent>{renderPreview()}</CardContent>
    </Card>
  );
}
