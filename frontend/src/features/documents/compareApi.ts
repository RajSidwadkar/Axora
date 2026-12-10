import apiClient from "@/api/client";

export type CompareLineType = "added" | "removed" | "unchanged";

export interface CompareLine {
  type: CompareLineType;
  text: string;
}

export interface CompareResult {
  lines: CompareLine[];
}

export async function getCompare(
  id: number,
  from: number,
  to: number,
): Promise<CompareResult> {
  const response = await apiClient.get<CompareResult>(
    `/documents/${id}/compare`,
    {
      params: { from, to },
    },
  );
  return response.data;
}
