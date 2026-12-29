import type { CashDrawerOutcome, CashDrawerReason } from "./interfaces";

export const REASON_LABELS: Record<CashDrawerReason, string> = {
  checkout: "Bayar di kasir",
  payment: "Bayar saat ambil",
  charges: "Biaya antar jemput",
  test: "Tes buka laci",
};

export const OUTCOME_LABELS: Record<CashDrawerOutcome, string> = {
  sent: "Laci terbuka",
  failed: "Gagal (pakai kunci)",
  skipped: "Laci tidak dipakai",
};

/** HeroUI Chip colors; never color alone, the label always says it too. */
export const OUTCOME_COLORS: Record<
  CashDrawerOutcome,
  "success" | "danger" | "default"
> = {
  sent: "success",
  failed: "danger",
  skipped: "default",
};

const time = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

/** "20 Des 09.15" in the browser's timezone (the store's, for the owner). */
export function formatEventTime(iso: string) {
  return time.format(new Date(iso));
}
