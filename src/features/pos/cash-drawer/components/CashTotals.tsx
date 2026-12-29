import { Card, Typography } from "@heroui/react";

import { StatCardGrid } from "@components/stat-card";
import {
  formatNumber,
  formatRupiah,
  formatRupiahTile,
} from "@features/pos/statistics/format";
import type { CashTotals as Totals } from "../interfaces";

function Tile({
  label,
  value,
  footnote,
}: {
  label: string;
  value: string;
  footnote?: string;
}) {
  return (
    <Card className="min-w-0">
      <Card.Content className="flex flex-col gap-1.5 p-3 sm:p-4">
        <Typography type="body-sm" color="muted" weight="medium" truncate>
          {label}
        </Typography>
        <span
          title={value}
          className="truncate text-xl font-semibold text-foreground tabular-nums sm:text-2xl"
        >
          {value}
        </span>
        {footnote && (
          <Typography type="body-xs" color="muted">
            {footnote}
          </Typography>
        )}
      </Card.Content>
    </Card>
  );
}

/** Headline numbers of the range. */
export default function CashTotals({ totals }: { totals: Totals }) {
  const diff = totals.difference;
  return (
    <StatCardGrid>
      <Tile
        label="Tunai masuk"
        value={formatRupiahTile(totals.cashReceived)}
        footnote="Dari transaksi yang dibayar tunai."
      />
      <Tile
        label="Tercatat per kasir"
        value={formatRupiahTile(totals.recorded)}
        footnote={`${formatNumber(
          totals.payments
        )} pembayaran tunai di tablet.`}
      />
      <Tile
        label="Selisih"
        value={
          diff === 0
            ? "Rp 0"
            : `${diff > 0 ? "+" : "−"}${formatRupiah(Math.abs(diff))}`
        }
        footnote={diff === 0 ? "Cocok." : "Lihat penjelasan di bawah."}
      />
      <Tile
        label="Laci terbuka"
        value={formatNumber(totals.drawerOpened)}
        footnote={
          totals.drawerFailed > 0
            ? `${formatNumber(
                totals.drawerFailed
              )} kali gagal (dibuka pakai kunci).`
            : "Saat bayar tunai."
        }
      />
      <Tile
        label="Tes buka laci"
        value={formatNumber(totals.tests)}
        footnote="Laci dibuka tanpa pembayaran."
      />
    </StatCardGrid>
  );
}
