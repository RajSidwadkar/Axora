import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getDocuments,
  type GetDocumentsParams,
} from "@/features/documents/api";

export function useDocuments(params: GetDocumentsParams) {
  return useQuery({
    queryKey: ["documents", params],
    queryFn: () => getDocuments(params),
    placeholderData: keepPreviousData,
  });
}
