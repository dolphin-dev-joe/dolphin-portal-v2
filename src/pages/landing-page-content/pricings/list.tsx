import { Icon } from "@iconify/react";
import { useCustomMutation, useInvalidate } from "@refinedev/core";
import DataTable from "@components/table";
import { ActionButton } from "@components/table/types";
import { columnsPricingItems } from "@features/landing-page-content/pricings/columns";
import { IPricing } from "@features/landing-page-content/pricings/interfaces";
import { usePricingFilters } from "@features/landing-page-content/pricings/filters";

interface SyncResult {
  linked: number;
  updated: number;
  unlinked: number;
}

export default function PricingItemsPage() {
  const filters = usePricingFilters();
  const invalidate = useInvalidate();
  const { mutate: syncPos, mutation } = useCustomMutation<{ data: SyncResult }>();

  // Items linked to a POS service copy its price on every POS save; this
  // copies them all again, in case a copy failed.
  const runSync = () =>
    syncPos(
      {
        url: "pricings/sync-pos",
        method: "post",
        values: {},
        successNotification: (res) => {
          const r = res?.data?.data;
          return {
            type: "success",
            message: r
              ? `Harga POS disinkronkan: ${r.linked} item terhubung, ${r.updated} harga berubah${
                  r.unlinked ? `, ${r.unlinked} dilepas (layanan POS sudah dihapus)` : ""
                }.`
              : "Harga POS disinkronkan.",
          };
        },
      },
      { onSuccess: () => void invalidate({ resource: "pricings", invalidates: ["list"] }) },
    );

  return (
    <DataTable<IPricing>
      resource="pricings"
      columns={columnsPricingItems}
      withSearch
      customFilters={filters}
      customActionButtons={[
        {
          key: "sync-pos",
          label: "Sinkronkan harga POS",
          variant: "secondary",
          icon: <Icon icon="mdi:sync" width={16} />,
          onPress: runSync,
          isLoading: mutation.isPending,
        },
      ]}
      actionColumns={[
        ActionButton.Create,
        ActionButton.Edit,
        ActionButton.Delete,
      ]}
    />
  );
}
