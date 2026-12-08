import { useState } from "react";
import axios from "axios";
import { X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSetDocumentTags, useTags } from "@/features/collections/hooks";
import type { Tag } from "@/types";

interface TagEditorProps {
  documentId: number;
  tags: Tag[];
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

export function TagEditor({ documentId, tags }: TagEditorProps) {
  const { data: allTags = [] } = useTags();
  const setDocumentTags = useSetDocumentTags();
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);

  const availableTags = allTags.filter(
    (tag) => !tags.some((applied) => applied.id === tag.id),
  );
  const tagItems = availableTags.map((tag) => ({
    value: String(tag.id),
    label: tag.name,
  }));
  const activeValue = tagItems.some((item) => item.value === selectedTagId)
    ? selectedTagId
    : null;

  function handleAdd() {
    if (!activeValue) {
      return;
    }

    const nextTagIds = [...tags.map((tag) => tag.id), Number(activeValue)];
    setDocumentTags.mutate(
      { documentId, tagIds: nextTagIds },
      {
        onSuccess: () => {
          setSelectedTagId(null);
          toast.success("Tag added");
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, "Failed to add tag"));
        },
      },
    );
  }

  function handleRemove(tagId: number) {
    const nextTagIds = tags
      .filter((tag) => tag.id !== tagId)
      .map((tag) => tag.id);

    setDocumentTags.mutate(
      { documentId, tagIds: nextTagIds },
      {
        onSuccess: () => {
          toast.success("Tag removed");
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, "Failed to remove tag"));
        },
      },
    );
  }

  return (
    <div className="space-y-3">
      {tags.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge key={tag.id} variant="secondary" className="gap-1 pr-1">
              <span>{tag.name}</span>
              <button
                type="button"
                aria-label={`Remove ${tag.name}`}
                disabled={setDocumentTags.isPending}
                onClick={() => handleRemove(tag.id)}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20 disabled:opacity-50"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No tags assigned</p>
      )}

      <div className="flex items-center gap-2">
        <Select
          items={tagItems}
          value={activeValue}
          onValueChange={setSelectedTagId}
          disabled={availableTags.length === 0 || setDocumentTags.isPending}
        >
          <SelectTrigger aria-label="Select tag" className="flex-1">
            <SelectValue placeholder="Select a tag..." />
          </SelectTrigger>
          <SelectContent>
            {tagItems.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          disabled={!activeValue || setDocumentTags.isPending}
          onClick={handleAdd}
        >
          Add
        </Button>
      </div>
    </div>
  );
}

export default TagEditor;
