import { useCustomMutation, useInvalidate } from "@refinedev/core";
import { useCustomerSummary } from "./CustomerFilterTiles";

/**
 * Reactivates a customer the cashier deleted on the POS (a delete there only
 * deactivates the row). The tablets pick it up on their next sync. The API
 * refuses when another active customer now has the same phone number.
 */
export function useRestoreCustomer(id: string) {
  const invalidate = useInvalidate();
  // Not fetched here; only refreshed (shared cache) for the list tiles.
  const { query: summary } = useCustomerSummary({ enabled: false });
  const { mutate, mutation } = useCustomMutation();

  const restore = () =>
    mutate(
      {
        url: `pos/customers/${id}/restore`,
        method: "patch",
        values: {},
        successNotification: () => ({
          message: "Pelanggan dipulihkan dan akan muncul lagi di POS",
          type: "success",
        }),
      },
      {
        onSuccess: () => {
          invalidate({ resource: "pos-customers", id, invalidates: ["list", "detail"] });
          summary.refetch();
        },
      },
    );

  return { restore, isRestoring: mutation.isPending };
}
