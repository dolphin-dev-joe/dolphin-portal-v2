import { useMemo } from "react";
import { useList } from "@refinedev/core";
import type { SelectItemType } from "@/interfaces/common";
import type { IPosPerfume } from "@features/pos/perfumes/interfaces";

/**
 * POS perfumes a landing perfume can follow (API migration 0016).
 * Fetched fresh (no 24h lookup cache): the point is the current POS state.
 */
export function usePosPerfumes() {
  const { result, query } = useList<IPosPerfume>({
    resource: "pos-perfumes",
    pagination: { mode: "server", pageSize: 500 },
    sorters: [{ field: "sortOrder", order: "asc" }],
  });

  return useMemo(() => {
    const perfumes = result?.data ?? [];
    const byId = new Map(perfumes.map((p) => [String(p.id), p]));
    const options: SelectItemType[] = perfumes.map((p) => {
      const label = `${p.name}${p.isActive ? "" : " (nonaktif di POS)"}`;
      return { key: String(p.id), value: String(p.id), label, text: label };
    });
    return { options, byId, isLoading: query.isLoading };
  }, [result, query.isLoading]);
}
