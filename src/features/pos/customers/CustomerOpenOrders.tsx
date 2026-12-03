import { Button, Card, Skeleton, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useList, useNavigation } from "@refinedev/core";
import { formatIDR, STATUS_CONFIG, FALLBACK_STATUS } from "@features/pos/transactions/config";
import type { IPosTransaction } from "@features/pos/transactions/interfaces";
import { PaymentStatusChip, StatusChip } from "@features/pos/transactions/StatusChip";
import { useSendOrderWhatsApp } from "@features/pos/transactions/whatsapp";
import { formatDateTimeShort } from "@utils/date";
import { formatDaysAgo } from "./utils";

/**
 * Laundry of this customer still in store (pending → ready), oldest first so
 * the order waiting longest is on top, as on the POS detail pane.
 */
export function CustomerOpenOrders({ customerId }: { customerId: string }) {
  const { show } = useNavigation();
  const { send, pendingId } = useSendOrderWhatsApp();
  const { result, query } = useList<IPosTransaction>({
    resource: "pos-transactions",
    filters: [
      { field: "customerId", operator: "eq", value: customerId },
      { field: "open", operator: "eq", value: true },
    ],
    sorters: [{ field: "createdAt", order: "asc" }],
    pagination: { currentPage: 1, pageSize: 50 },
  });
  const orders = result?.data ?? [];

  return (
    <section className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <Typography type="body-xs" color="muted" weight="semibold" className="uppercase tracking-wide">
          Cucian yang masih di toko
        </Typography>
        {orders.length > 0 && (
          <Typography type="body-xs" color="muted">
            {orders.length} order
          </Typography>
        )}
      </div>

      {query.isLoading ? (
        <Skeleton className="h-20 w-full rounded-2xl" />
      ) : orders.length === 0 ? (
        <Card>
          <Card.Content className="flex items-center gap-3 p-4">
            <Icon icon="mdi:check-circle-outline" width={20} className="shrink-0 text-success" />
            <Typography type="body-sm" color="muted">
              Tidak ada cucian yang menunggu diambil.
            </Typography>
          </Card.Content>
        </Card>
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {orders.map((tx) => {
            const cfg = STATUS_CONFIG[tx.status] ?? FALLBACK_STATUS;
            return (
              <Card key={tx.id}>
                <Card.Content className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-tertiary text-muted">
                        <Icon icon={cfg.icon} width={18} />
                      </span>
                      <div className="min-w-0">
                        <Typography type="body-sm" weight="semibold" className="truncate font-mono">
                          {tx.invoiceNumber}
                        </Typography>
                        <Typography type="body-xs" color="muted" className="truncate">
                          Masuk {formatDaysAgo(tx.createdAt).toLowerCase()}
                          {tx.estimatedCompletionAt &&
                            ` · Estimasi ${formatDateTimeShort(tx.estimatedCompletionAt)}`}
                        </Typography>
                      </div>
                    </div>
                    <Typography type="body-sm" weight="semibold" className="shrink-0 tabular-nums">
                      {formatIDR(tx.total)}
                    </Typography>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusChip status={tx.status} size="sm" />
                    {tx.paymentStatus === "unpaid" && <PaymentStatusChip status="unpaid" size="sm" />}
                    <div className="ms-auto flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        isIconOnly
                        aria-label="Kirim status order via WhatsApp"
                        isDisabled={pendingId === tx.id}
                        onPress={() => send(tx)}
                      >
                        <Icon icon="mdi:whatsapp" width={18} className="text-success" />
                      </Button>
                      <Button variant="secondary" size="sm" onPress={() => show("pos-transactions", tx.id)}>
                        Detail
                        <Icon icon="mdi:arrow-right" width={16} />
                      </Button>
                    </div>
                  </div>
                </Card.Content>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
