import {
  Button,
  Card,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  cn,
  type Key,
} from "@heroui/react";
import { useCustom } from "@refinedev/core";
import { useState } from "react";

import { formatNumber, formatRupiah } from "@features/pos/statistics/format";
import type { DateRange } from "@features/pos/statistics/ranges";
import type { CashDrawerEvent, CashDrawerReason } from "../interfaces";
import {
  OUTCOME_COLORS,
  OUTCOME_LABELS,
  REASON_LABELS,
  formatEventTime,
} from "../labels";

const PAGE_SIZE = 50;
const ALL = "all";
const REASON_FILTERS: { key: CashDrawerReason | typeof ALL; label: string }[] =
  [
    { key: ALL, label: "Semua" },
    { key: "test", label: REASON_LABELS.test },
    { key: "checkout", label: REASON_LABELS.checkout },
    { key: "payment", label: REASON_LABELS.payment },
    { key: "charges", label: REASON_LABELS.charges },
  ];

interface CashEventsCardProps {
  range: DateRange;
  /** Cashiers seen in the range, for the filter. */
  cashiers: { id: string; name: string }[];
}

/** Every ledger row in the range, newest first, filterable. */
export default function CashEventsCard({
  range,
  cashiers,
}: CashEventsCardProps) {
  const [reason, setReason] = useState<CashDrawerReason | typeof ALL>(ALL);
  const [cashierId, setCashierId] = useState<string>(ALL);
  // The page belongs to one range + filter: changing either starts at page 1.
  const filterKey = `${range.from}|${range.to}|${reason}|${cashierId}`;
  const [paging, setPaging] = useState({ key: filterKey, page: 1 });
  const page = paging.key === filterKey ? paging.page : 1;
  const setPage = (p: number) => setPaging({ key: filterKey, page: p });

  const { result, query } = useCustom<{
    data: CashDrawerEvent[];
    total: number;
  }>({
    url: "pos/cash-drawer/events",
    method: "get",
    config: {
      query: {
        from: range.from,
        to: range.to,
        page,
        limit: PAGE_SIZE,
        ...(reason !== ALL && { reason }),
        ...(cashierId !== ALL && { cashierId }),
      },
    },
    queryOptions: { placeholderData: (previous) => previous },
    errorNotification: false,
  });

  const events = result?.data?.data ?? [];
  const total = result?.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Card className="min-w-0">
      <Card.Header className="space-y-0.5">
        <Card.Title>Riwayat laci & tunai</Card.Title>
        <Card.Description>
          Setiap pembayaran tunai dan setiap tes buka laci dari tablet kasir.
          Tidak bisa diubah dari tablet.
        </Card.Description>
      </Card.Header>
      <Card.Content className="min-w-0 space-y-3">
        <ToggleButtonGroup
          aria-label="Jenis"
          size="sm"
          isDetached
          className="flex-wrap justify-start"
          selectionMode="single"
          selectedKeys={new Set<Key>([reason])}
          onSelectionChange={(keys) => {
            const [key] = keys;
            if (key) setReason(key as CashDrawerReason | typeof ALL);
          }}
        >
          {REASON_FILTERS.map((f) => (
            <ToggleButton key={f.key} id={f.key}>
              {f.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {cashiers.length > 1 && (
          <ToggleButtonGroup
            aria-label="Kasir"
            size="sm"
            isDetached
            className="flex-wrap justify-start"
            selectionMode="single"
            selectedKeys={new Set<Key>([cashierId])}
            onSelectionChange={(keys) => {
              const [key] = keys;
              if (key) setCashierId(String(key));
            }}
          >
            <ToggleButton id={ALL}>Semua kasir</ToggleButton>
            {cashiers.map((c) => (
              <ToggleButton key={c.id} id={c.id}>
                {c.name}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        )}

        {query.isError ? (
          <div className="flex flex-col items-start gap-2 py-4">
            <Typography type="body-sm" color="muted">
              {query.error?.message ?? "Riwayat gagal dimuat."}
            </Typography>
            <Button
              size="sm"
              variant="secondary"
              onPress={() => query.refetch()}
            >
              Coba lagi
            </Button>
          </div>
        ) : (
          <div
            aria-busy={query.isFetching}
            className={cn(
              "overflow-auto rounded-xl transition-opacity",
              query.isPlaceholderData && "opacity-60"
            )}
          >
            <table className="accent-table">
              <thead>
                <tr>
                  <th scope="col" className="text-left">
                    Waktu
                  </th>
                  <th scope="col" className="text-left">
                    Kasir
                  </th>
                  <th scope="col" className="text-left">
                    Jenis
                  </th>
                  <th scope="col" className="text-left">
                    No. nota
                  </th>
                  <th scope="col" className="text-right">
                    Jumlah
                  </th>
                  <th scope="col" className="text-left">
                    Laci
                  </th>
                </tr>
              </thead>
              <tbody>
                {events.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-3 text-muted">
                      {query.isLoading
                        ? "Memuat…"
                        : "Tidak ada catatan untuk filter ini."}
                    </td>
                  </tr>
                ) : (
                  events.map((e) => (
                    <tr key={e.id}>
                      <td className="py-2 whitespace-nowrap tabular-nums">
                        {formatEventTime(e.occurredAt)}
                      </td>
                      <td className="py-2 whitespace-nowrap">
                        {e.cashierName}
                      </td>
                      <td
                        className={cn(
                          "py-2 whitespace-nowrap",
                          e.reason === "test" && "font-semibold text-warning"
                        )}
                      >
                        {REASON_LABELS[e.reason] ?? e.reason}
                      </td>
                      <td className="py-2 font-mono whitespace-nowrap">
                        {e.invoiceNumber ?? "-"}
                      </td>
                      <td className="py-2 text-right whitespace-nowrap tabular-nums">
                        {e.amount === null ? "-" : formatRupiah(e.amount)}
                      </td>
                      <td className="py-2 whitespace-nowrap">
                        <Chip
                          color={OUTCOME_COLORS[e.outcome] ?? "default"}
                          variant="soft"
                          size="sm"
                        >
                          <Chip.Label>
                            {OUTCOME_LABELS[e.outcome] ?? e.outcome}
                          </Chip.Label>
                        </Chip>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <Typography type="body-xs" color="muted">
            {formatNumber(total)} catatan
          </Typography>
          {pages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                isDisabled={page <= 1}
                onPress={() => setPage(page - 1)}
              >
                Sebelumnya
              </Button>
              <Typography type="body-xs" color="muted">
                {page} / {pages}
              </Typography>
              <Button
                size="sm"
                variant="secondary"
                isDisabled={page >= pages}
                onPress={() => setPage(page + 1)}
              >
                Berikutnya
              </Button>
            </div>
          )}
        </div>
      </Card.Content>
    </Card>
  );
}
