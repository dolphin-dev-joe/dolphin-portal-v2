// GET /pos/cash-drawer/summary and /pos/cash-drawer/events (dolphin-api
// internal/pos/cashdrawer, migration 0018_cash_drawer_log).

export type CashDrawerReason = "checkout" | "payment" | "charges" | "test";
export type CashDrawerOutcome = "sent" | "failed" | "skipped";

export interface CashierDay {
  cashierId: string;
  cashierName: string;
  /** Cash payments taken by this cashier that day. */
  payments: number;
  amount: number;
  drawerOpened: number;
  drawerFailed: number;
  /** Drawer switched off or no printer set up: cash still taken. */
  drawerSkipped: number;
  /** "Tes Buka Laci" presses: the drawer opened without a sale. */
  tests: number;
}

export interface CashDay {
  date: string; // YYYY-MM-DD, store time
  /** Cash the transactions say came in (source of truth). */
  cashReceived: number;
  /** Cash in the ledger (sum of the cashiers). */
  recorded: number;
  /** cashReceived − recorded. */
  difference: number;
  cashiers: CashierDay[];
}

export interface CashTotals {
  cashReceived: number;
  recorded: number;
  difference: number;
  payments: number;
  drawerOpened: number;
  drawerFailed: number;
  drawerSkipped: number;
  tests: number;
}

export interface CashDrawerSummary {
  range: { from: string; to: string; timezone: string };
  totals: CashTotals;
  days: CashDay[];
}

export interface CashDrawerEvent {
  id: number;
  occurredAt: string;
  reason: CashDrawerReason;
  outcome: CashDrawerOutcome;
  amount: number | null;
  invoiceNumber: string | null;
  cashierId: string;
  cashierName: string;
}
