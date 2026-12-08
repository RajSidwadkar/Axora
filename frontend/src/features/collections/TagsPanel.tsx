import { useState, type FormEvent } from "react";
import axios from "axios";
import { X } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreateTag,
  useDeleteTag,
  useTags,
} from "@/features/collections/hooks";

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export default function TagsPanel() {
  const { data: tags = [], isLoading, isError, error, refetch } = useTags();
  const createTag = useCreateTag();
  const deleteTag = useDeleteTag();
  const [name, setName] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    createTag.mutate(trimmed, {
      onSuccess: () => {
        setName("");
        toast.success("Tag created");
      },
      onError: (err) => {
        toast.error(getErrorMessage(err, "Failed to create tag"));
      },
    });
  }

  function handleDelete(id: number) {
    deleteTag.mutate(id, {
      onSuccess: () => {
        toast.success("Tag deleted");
      },
      onError: (err) => {
        toast.error(getErrorMessage(err, "Failed to delete tag"));
      },
    });
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <Input
          placeholder="New tag name..."
          aria-label="Tag name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={createTag.isPending}
          className="max-w-xs"
        />
        <Button type="submit" disabled={createTag.isPending}>
          Add tag
        </Button>
      </form>

      {isLoading && <LoadingState label="Loading tags..." />}

      {isError && (
        <ErrorState
          message={getErrorMessage(error, "Failed to load tags")}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && tags.length === 0 && (
        <EmptyState title="No tags yet" />
      )}

      {!isLoading && !isError && tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge key={tag.id} variant="secondary" className="gap-1 pr-1">
              <span>{tag.name}</span>
              <button
                type="button"
                aria-label={`Delete ${tag.name}`}
                disabled={deleteTag.isPending}
                onClick={() => handleDelete(tag.id)}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20 disabled:opacity-50"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
