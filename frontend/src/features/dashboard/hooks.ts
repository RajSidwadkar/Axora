import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/features/dashboard/api";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboardStats,
    refetchInterval: 10000,
  });
}
