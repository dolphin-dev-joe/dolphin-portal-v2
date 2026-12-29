import { Button, Card, Typography } from "@heroui/react";
import { useCustom } from "@refinedev/core";
import { useMemo, useState } from "react";

import LoadingScreen from "@components/loading/LoadingScreen";
import CashDayCard from "@features/pos/cash-drawer/components/CashDayCard";
import CashEventsCard from "@features/pos/cash-drawer/components/CashEventsCard";
import CashTotals from "@features/pos/cash-drawer/components/CashTotals";
import type { CashDrawerSummary } from "@features/pos/cash-drawer/interfaces";
import RangeFilter from "@features/pos/statistics/components/RangeFilter";
import { formatRange } from "@features/pos/statistics/format";
import {
  DEFAULT_PRESET,
  presetRange,
  type DateRange,
  type PresetKey,
} from "@features/pos/statistics/ranges";

/** "Laci & Tunai": cash per day and per cashier, and every drawer open (GET /pos/cash-drawer/*). */
export default function PosCashDrawerPage() {
  const [preset, setPreset] = useState<PresetKey | "custom">(DEFAULT_PRESET);
  const [custom, setCustom] = useState<DateRange | null>(null);
  const range: DateRange =
    preset === "custom" && custom
      ? custom
      : presetRange(preset === "custom" ? DEFAULT_PRESET : preset);

  const { result, query } = useCustom<{ data: CashDrawerSummary }>({
    url: "pos/cash-drawer/summary",
    method: "get",
    config: { query: { from: range.from, to: range.to } },
    queryOptions: { placeholderData: (previous) => previous },
    errorNotification: false,
  });
  const summary = result?.data?.data;

  const cashiers = useMemo(() => {
    const byId = new Map<string, string>();
    for (const d of summary?.days ?? [])
      for (const c of d.cashiers)
        if (!byId.has(c.cashierId)) byId.set(c.cashierId, c.cashierName);
    return [...byId]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "id"));
  }, [summary]);

  if (!summary && query.isLoading) return <LoadingScreen />;

  return (
    <div className="mx-auto max-w-400 space-y-6 p-4 md:p-6 lg:p-8">
      <div className="space-y-1">
        <Typography type="h4">Laci & Tunai</Typography>
        <Typography type="body-sm" color="muted">
          Uang tunai per hari dan per kasir, dan kapan laci uang dibuka.
          Cocokkan dengan isi laci saat tutup toko.
        </Typography>
      </div>

      <div className="space-y-2">
        <RangeFilter
          preset={preset}
          custom={custom}
          onPreset={setPreset}
          onCustom={(r) => {
            setCustom(r);
            setPreset("custom");
          }}
        />
        {summary && (
          <Typography type="body-xs" color="muted">
            {formatRange(summary.range.from, summary.range.to)}
          </Typography>
        )}
      </div>

      {summary ? (
        <div
          className={
            query.isPlaceholderData
              ? "space-y-4 opacity-60 transition-opacity"
              : "space-y-4 transition-opacity"
          }
        >
          <CashTotals totals={summary.totals} />

          {summary.totals.difference !== 0 && (
            <Typography type="body-sm" color="muted">
              Selisih = tunai dari transaksi dikurangi tunai yang tercatat per
              kasir. Biasanya karena pembayaran sebelum fitur ini ada, tablet
              belum tersinkron (offline), pembayaran ditandai lunas dari portal,
              atau order dibatalkan setelah dibayar.
            </Typography>
          )}

          {summary.days.length === 0 ? (
            <Card>
              <Card.Content className="py-10 text-center">
                <Typography type="body-sm" color="muted">
                  Belum ada pembayaran tunai di periode ini.
                </Typography>
              </Card.Content>
            </Card>
          ) : (
            summary.days.map((d) => <CashDayCard key={d.date} day={d} />)
          )}

          <CashEventsCard range={range} cashiers={cashiers} />
        </div>
      ) : (
        <Card>
          <Card.Content className="flex flex-col items-center gap-3 py-10 text-center">
            <Typography type="body" weight="medium">
              Data laci & tunai gagal dimuat.
            </Typography>
            <Typography type="body-sm" color="muted">
              {query.error?.message ?? "Periksa koneksi lalu coba lagi."}
            </Typography>
            <Button
              size="sm"
              variant="secondary"
              onPress={() => query.refetch()}
            >
              Coba lagi
            </Button>
          </Card.Content>
        </Card>
      )}
    </div>
  );
}
