import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getAuditLogs,
  getUsers,
  updateUserRole,
} from "@/features/admin/api";
import type { Role } from "@/types";

export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: Role }) =>
      updateUserRole(id, role),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      void queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

export function useAuditLogs(page: number, size: number) {
  return useQuery({
    queryKey: ["audit-logs", page, size],
    queryFn: () => getAuditLogs({ page, size }),
    placeholderData: keepPreviousData,
  });
}
