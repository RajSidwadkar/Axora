import { useState } from "react";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCompare, useDocument } from "@/features/documents/hooks";
import { cn } from "@/lib/utils";

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export default function VersionComparePage() {
  const { id } = useParams();
  const documentId = Number(id);
  const isValidId = Number.isInteger(documentId) && documentId > 0;

  const [selectedFrom, setSelectedFrom] = useState<number | null>(null);
  const [selectedTo, setSelectedTo] = useState<number | null>(null);

  const documentQuery = useDocument(documentId);

  const versions = documentQuery.data?.versions ?? [];
  const sortedVersions = [...versions].sort(
    (a, b) => a.versionNumber - b.versionNumber,
  );

  const defaultFrom =
    sortedVersions.length >= 2
      ? sortedVersions[sortedVersions.length - 2].versionNumber
      : sortedVersions[0]?.versionNumber;
  const defaultTo = sortedVersions[sortedVersions.length - 1]?.versionNumber;

  const fromVersion = selectedFrom ?? defaultFrom;
  const toVersion = selectedTo ?? defaultTo;

  const compareQuery = useCompare(documentId, fromVersion, toVersion);

  if (documentQuery.isLoading) {
    return <LoadingState label="Loading versions..." />;
  }

  if (documentQuery.isError) {
    return (
      <div className="space-y-4">
        <ErrorState
          message={getErrorMessage(
            documentQuery.error,
            "Failed to load document",
          )}
          onRetry={() => documentQuery.refetch()}
        />
        <Button variant="outline" render={<Link to="/documents" />}>
          Back to documents
        </Button>
      </div>
    );
  }

  if (!isValidId || !documentQuery.data) {
    return (
      <EmptyState
        title="Document not found"
        action={
          <Button variant="outline" render={<Link to="/documents" />}>
            Back to documents
          </Button>
        }
      />
    );
  }

  const versionOptions = sortedVersions.map((version) => ({
    value: String(version.versionNumber),
    label: `v${version.versionNumber}`,
  }));

  const isSameVersion =
    fromVersion !== undefined &&
    toVersion !== undefined &&
    fromVersion === toVersion;

  const lines = compareQuery.data?.lines ?? [];
  const addedCount = lines.filter((line) => line.type === "added").length;
  const removedCount = lines.filter((line) => line.type === "removed").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Compare versions
          </h1>
          <p className="text-sm text-muted-foreground">
            {documentQuery.data.name}
          </p>
        </div>
        <Button
          variant="outline"
          render={<Link to={`/documents/${documentId}`} />}
        >
          <ArrowLeft />
          Back to document
        </Button>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="compare-from">From</Label>
            <Select
              items={versionOptions}
              value={fromVersion !== undefined ? String(fromVersion) : ""}
              onValueChange={(value) => {
                if (value !== null) {
                  setSelectedFrom(Number(value));
                }
              }}
            >
              <SelectTrigger
                id="compare-from"
                aria-label="From"
                className="w-32"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {versionOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="compare-to">To</Label>
            <Select
              items={versionOptions}
              value={toVersion !== undefined ? String(toVersion) : ""}
              onValueChange={(value) => {
                if (value !== null) {
                  setSelectedTo(Number(value));
                }
              }}
            >
              <SelectTrigger id="compare-to" aria-label="To" className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {versionOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isSameVersion ? (
        <Card>
          <CardContent>
            <EmptyState title="Choose two different versions" />
          </CardContent>
        </Card>
      ) : compareQuery.isLoading ? (
        <LoadingState label="Comparing versions..." />
      ) : compareQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            compareQuery.error,
            "Failed to compare versions",
          )}
          onRetry={() => compareQuery.refetch()}
        />
      ) : (
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between gap-4">
              <CardTitle>Diff</CardTitle>
              <span className="text-sm text-muted-foreground">
                {`${addedCount} added, ${removedCount} removed`}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-96 overflow-y-auto font-mono text-xs leading-6">
              {lines.map((line, index) => (
                <div
                  key={`${index}-${line.type}`}
                  className={cn(
                    "flex gap-3 px-4 py-0.5 whitespace-pre-wrap",
                    line.type === "added" &&
                      "bg-green-500/15 text-green-900 dark:text-green-200",
                    line.type === "removed" &&
                      "bg-red-500/15 text-red-900 line-through dark:text-red-200",
                  )}
                >
                  <span className="w-3 shrink-0 select-none">
                    {line.type === "added"
                      ? "+"
                      : line.type === "removed"
                        ? "-"
                        : " "}
                  </span>
                  <span className="min-w-0 flex-1">{line.text}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
