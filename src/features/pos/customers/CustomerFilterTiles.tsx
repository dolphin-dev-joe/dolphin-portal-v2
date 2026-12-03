import { Skeleton, Typography, cn } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useCustom } from "@refinedev/core";
import { CUSTOMER_FILTERS, CUSTOMER_FILTER_KEYS, type CustomerFilterKey } from "./filters";
import type { IPosCustomerSummary } from "./interfaces";
import { formatCompactIDR } from "./utils";

/** Query key of the summary, so it can be refetched after a restore. */
export const CUSTOMER_SUMMARY_KEY = ["pos-customers", "summary"];

export function useCustomerSummary({ enabled = true }: { enabled?: boolean } = {}) {
  const { result, query } = useCustom<{ data: IPosCustomerSummary }>({
    url: "pos/customers/summary",
    method: "get",
    errorNotification: false,
    queryOptions: { queryKey: CUSTOMER_SUMMARY_KEY, refetchOnWindowFocus: true, enabled },
  });
  return { summary: result?.data?.data, query };
}

/**
 * Count tiles that double as the list filters (as on the POS). Clicking the
 * selected tile goes back to all customers.
 */
export function CustomerFilterTiles({
  selected,
  onSelect,
}: {
  selected: CustomerFilterKey;
  onSelect: (key: CustomerFilterKey) => void;
}) {
  const { summary, query } = useCustomerSummary();
  // Older API without the summary: the tiles would only show zeros.
  if (query.isError) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {CUSTOMER_FILTER_KEYS.map((key) => {
        const cfg = CUSTOMER_FILTERS[key];
        const isSelected = selected === key;
        const unpaidTotal =
          key === "unpaid" && summary && Number(summary.unpaidTotal) > 0
            ? formatCompactIDR(summary.unpaidTotal)
            : null;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={isSelected}
            title={cfg.hint}
            onClick={() => onSelect(isSelected && key !== "all" ? "all" : key)}
            className={cn(
              "flex min-w-0 items-center gap-3 rounded-2xl border bg-surface p-3 text-start transition-colors",
              "hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              isSelected ? cfg.ring : "border-divider",
            )}
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                cfg.tone,
              )}
            >
              <Icon icon={cfg.icon} width={22} />
            </span>
            <span className="flex min-w-0 flex-col">
              {summary ? (
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="text-xl font-bold tabular-nums text-foreground">
                    {cfg.count(summary)}
                  </span>
                  {unpaidTotal && (
                    <span className="truncate text-xs font-semibold text-warning">
                      {unpaidTotal}
                    </span>
                  )}
                </span>
              ) : (
                <Skeleton className="my-1 h-5 w-10 rounded-md" />
              )}
              <Typography type="body-xs" color="muted" className="truncate">
                {cfg.label}
              </Typography>
            </span>
          </button>
        );
      })}
    </div>
  );
}
