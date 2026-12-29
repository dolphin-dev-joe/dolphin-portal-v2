import { Card, Chip, cn } from "@heroui/react";

import {
  formatBucketLabel,
  formatNumber,
  formatRupiah,
} from "@features/pos/statistics/format";
import type { CashDay } from "../interfaces";

const HEADERS = [
  "Kasir",
  "Bayar tunai",
  "Jumlah",
  "Laci terbuka",
  "Gagal",
  "Laci tidak dipakai",
  "Tes buka laci",
];
const NUMERIC = [false, true, true, true, true, true, true];

/** One day: cash from the transactions, then what each cashier took. */
export default function CashDayCard({ day }: { day: CashDay }) {
  const diff = day.difference;

  return (
    <Card className="min-w-0">
      <Card.Header className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <Card.Title>{formatBucketLabel(day.date, "day")}</Card.Title>
          <Card.Description>
            Tunai masuk {formatRupiah(day.cashReceived)} · tercatat per kasir{" "}
            {formatRupiah(day.recorded)}
          </Card.Description>
        </div>
        {diff !== 0 && (
          <Chip color="warning" variant="soft" size="sm">
            <Chip.Label>
              Selisih {diff > 0 ? "+" : "−"}
              {formatRupiah(Math.abs(diff))}
            </Chip.Label>
          </Chip>
        )}
      </Card.Header>
      <Card.Content className="min-w-0">
        <div className="overflow-auto rounded-xl">
          <table className="accent-table">
            <thead>
              <tr>
                {HEADERS.map((h, i) => (
                  <th
                    key={h}
                    scope="col"
                    className={NUMERIC[i] ? "text-right" : "text-left"}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {day.cashiers.length === 0 ? (
                <tr>
                  <td colSpan={HEADERS.length} className="py-3 text-muted">
                    Belum ada catatan dari tablet untuk hari ini.
                  </td>
                </tr>
              ) : (
                day.cashiers.map((c) => (
                  <tr key={c.cashierId}>
                    <td className="py-2 whitespace-nowrap">{c.cashierName}</td>
                    <Num>{formatNumber(c.payments)}</Num>
                    <Num>{formatRupiah(c.amount)}</Num>
                    <Num>{formatNumber(c.drawerOpened)}</Num>
                    <Num warn={c.drawerFailed > 0}>
                      {formatNumber(c.drawerFailed)}
                    </Num>
                    <Num>{formatNumber(c.drawerSkipped)}</Num>
                    <Num warn={c.tests > 0}>{formatNumber(c.tests)}</Num>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card.Content>
    </Card>
  );
}

function Num({ children, warn = false }: { children: string; warn?: boolean }) {
  return (
    <td
      className={cn(
        "py-2 text-right whitespace-nowrap tabular-nums",
        warn && "font-semibold text-warning"
      )}
    >
      {children}
    </td>
  );
}
