import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  deleteDocument,
  getDocument,
  getDocuments,
  renameDocument,
  type GetDocumentsParams,
} from "@/features/documents/api";
import { getCompare } from "@/features/documents/compareApi";

export function useDocuments(params: GetDocumentsParams) {
  return useQuery({
    queryKey: ["documents", params],
    queryFn: () => getDocuments(params),
    placeholderData: keepPreviousData,
    refetchInterval: (query) => {
      const hasActiveUpload = query.state.data?.content.some(
        (doc) => doc.status === "PROCESSING" || doc.status === "UPLOADING",
      );
      return hasActiveUpload ? 3000 : false;
    },
  });
}

export function useDocument(id: number) {
  return useQuery({
    queryKey: ["document", id],
    queryFn: () => getDocument(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useCompare(
  id: number,
  from?: number | null,
  to?: number | null,
) {
  const hasValidVersions =
    typeof from === "number" &&
    typeof to === "number" &&
    Number.isFinite(from) &&
    Number.isFinite(to) &&
    from !== to;

  return useQuery({
    queryKey: ["compare", id, from, to],
    queryFn: () => getCompare(id, from as number, to as number),
    enabled: Number.isInteger(id) && id > 0 && hasValidVersions,
  });
}

export function useRenameDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) =>
      renameDocument(id, name),
    onSuccess: (_data, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
      void queryClient.invalidateQueries({ queryKey: ["document", id] });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteDocument(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
      void queryClient.invalidateQueries({ queryKey: ["document", id] });
    },
  });
}
