import { useState, type FormEvent } from "react";
import axios from "axios";
import { Plus } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  useCollections,
  useCreateCollection,
  useRemoveFromCollection,
} from "@/features/collections/hooks";
import StatusBadge from "@/features/documents/StatusBadge";
import { formatDate } from "@/lib/format";

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export default function CollectionsPanel() {
  const {
    data: collections = [],
    isLoading,
    isError,
    error,
  } = useCollections();
  const createCollection = useCreateCollection();
  const removeFromCollection = useRemoveFromCollection();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [expandedIds, setExpandedIds] = useState<number[]>([]);

  function toggleExpanded(id: number) {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleOpenDialog() {
    setName("");
    setDialogOpen(true);
  }

  function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    createCollection.mutate(trimmed, {
      onSuccess: () => {
        setName("");
        setDialogOpen(false);
        toast.success("Collection created");
      },
      onError: (err) => {
        toast.error(getErrorMessage(err, "Failed to create collection"));
      },
    });
  }

  function handleRemove(collectionId: number, documentId: number) {
    removeFromCollection.mutate(
      { collectionId, documentId },
      {
        onSuccess: () => {
          toast.success("Removed from collection");
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, "Failed to remove document"));
        },
      },
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleOpenDialog}>
          <Plus />
          New collection
        </Button>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading collections...</p>
      )}

      {isError && (
        <p className="text-sm text-destructive">
          {getErrorMessage(error, "Failed to load collections")}
        </p>
      )}

      {!isLoading && !isError && collections.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No collections yet
        </p>
      )}

      {!isLoading && !isError && collections.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => {
            const isExpanded = expandedIds.includes(collection.id);
            const count = collection.documents.length;

            return (
              <Card key={collection.id} className="self-start">
                <CardHeader>
                  <CardTitle>{collection.name}</CardTitle>
                  <CardDescription>
                    {count} {count === 1 ? "document" : "documents"} · Created{" "}
                    {formatDate(collection.createdAt)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleExpanded(collection.id)}
                  >
                    View documents
                  </Button>

                  {isExpanded && (
                    <div className="space-y-2 border-t pt-3">
                      {count === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          No documents in this collection
                        </p>
                      ) : (
                        collection.documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between gap-2 text-sm"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Link
                                to={`/documents/${doc.id}`}
                                className="truncate font-medium hover:underline"
                              >
                                {doc.name}
                              </Link>
                              <StatusBadge status={doc.status} />
                            </div>
                            <Button
                              variant="ghost"
                              size="xs"
                              disabled={removeFromCollection.isPending}
                              onClick={() =>
                                handleRemove(collection.id, doc.id)
                              }
                            >
                              Remove
                            </Button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New collection</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <Input
              placeholder="Collection name..."
              aria-label="Collection name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={createCollection.isPending}
              autoFocus
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={createCollection.isPending}
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!name.trim() || createCollection.isPending}
              >
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
