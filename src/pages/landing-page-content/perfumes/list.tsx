import { Icon } from "@iconify/react";
import { useCustomMutation, useInvalidate } from "@refinedev/core";
import DataTable from "@components/table";
import { ActionButton } from "@components/table/types";
import { columnsPerfume } from "@features/landing-page-content/perfumes/columns";
import { IPerfume } from "@features/landing-page-content/perfumes/interfaces";
import { usePerfumeFilters } from "@features/landing-page-content/perfumes/filters";

interface SyncResult {
  linked: number;
  updated: number;
  unlinked: number;
}

export default function PerfumesPage() {
  const filters = usePerfumeFilters();
  const invalidate = useInvalidate();
  const { mutate: syncPos, mutation } = useCustomMutation<{ data: SyncResult }>();

  // Perfumes linked to a POS perfume copy its name and availability on every
  // POS save; this copies them all again, in case a copy failed.
  const runSync = () =>
    syncPos(
      {
        url: "perfumes/sync-pos",
        method: "post",
        values: {},
        successNotification: (res) => {
          const r = res?.data?.data;
          return {
            type: "success",
            message: r
              ? `Parfum POS disinkronkan: ${r.linked} parfum terhubung, ${r.updated} berubah${
                  r.unlinked ? `, ${r.unlinked} dilepas & disembunyikan (parfum POS sudah dihapus)` : ""
                }.`
              : "Parfum POS disinkronkan.",
          };
        },
      },
      { onSuccess: () => void invalidate({ resource: "perfumes", invalidates: ["list"] }) },
    );

  return (
    <DataTable<IPerfume>
      resource={"perfumes"}
      columns={columnsPerfume}
      withSearch
      customFilters={filters}
      customActionButtons={[
        {
          key: "sync-pos",
          label: "Sinkronkan parfum POS",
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
