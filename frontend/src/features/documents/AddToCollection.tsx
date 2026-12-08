import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAddToCollection,
  useCollections,
} from "@/features/collections/hooks";

interface AddToCollectionProps {
  documentId: number;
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

export function AddToCollection({ documentId }: AddToCollectionProps) {
  const { data: collections = [] } = useCollections();
  const addToCollection = useAddToCollection();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const collectionItems = collections.map((collection) => ({
    value: String(collection.id),
    label: collection.name,
  }));
  const activeValue = collectionItems.some((item) => item.value === selectedId)
    ? selectedId
    : null;

  function handleAdd() {
    if (!activeValue) {
      return;
    }

    addToCollection.mutate(
      { collectionId: Number(activeValue), documentId },
      {
        onSuccess: () => {
          setSelectedId(null);
          toast.success("Added to collection");
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, "Failed to add to collection"));
        },
      },
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        items={collectionItems}
        value={activeValue}
        onValueChange={setSelectedId}
        disabled={collections.length === 0 || addToCollection.isPending}
      >
        <SelectTrigger aria-label="Select collection" className="flex-1">
          <SelectValue placeholder="Select a collection..." />
        </SelectTrigger>
        <SelectContent>
          {collectionItems.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        disabled={!activeValue || addToCollection.isPending}
        onClick={handleAdd}
      >
        Add to collection
      </Button>
    </div>
  );
}

export default AddToCollection;
