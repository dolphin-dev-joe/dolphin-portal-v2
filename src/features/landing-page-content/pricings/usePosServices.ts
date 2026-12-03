import { useMemo } from "react";
import { useList } from "@refinedev/core";
import type { SelectItemType } from "@/interfaces/common";
import type { IPosService } from "@features/pos/services/interfaces";

export const formatRupiah = (price: string | number) => `Rp ${Number(price).toLocaleString("id-ID")}`;

/**
 * POS services a landing price list item can follow (migration 0015).
 * Fetched fresh (no 24h lookup cache): the point is the current POS price.
 */
export function usePosServices() {
  const { result, query } = useList<IPosService>({
    resource: "pos-services",
    pagination: { mode: "server", pageSize: 500 },
    sorters: [{ field: "sortOrder", order: "asc" }],
  });

  return useMemo(() => {
    const services = result?.data ?? [];
    const byId = new Map(services.map((s) => [s.id, s]));
    const options: SelectItemType[] = services.map((s) => {
      const label = `${s.name} · ${formatRupiah(s.price)}/${s.unit}${s.isActive ? "" : " (nonaktif di POS)"}`;
      return { key: s.id, value: s.id, label, text: label };
    });
    return { options, byId, isLoading: query.isLoading };
  }, [result, query.isLoading]);
}
