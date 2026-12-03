import type { IPosCustomerSummary } from "./interfaces";

export type CustomerFilterKey = "all" | "inLaundry" | "unpaid" | "neverOrdered" | "inactive";

export interface CustomerFilterConfig {
  label: string;
  hint: string;
  icon: string;
  /** Icon tile + selected border, in the tile's own color. */
  tone: string;
  ring: string;
  filters: { field: string; value: string | boolean }[];
  count: (s: IPosCustomerSummary) => number;
}

const ACTIVE = { field: "isActive", value: true };

/** Quick filters of the customer list, the same four as on the POS + deleted. */
export const CUSTOMER_FILTERS: Record<CustomerFilterKey, CustomerFilterConfig> = {
  all: {
    label: "Semua pelanggan",
    hint: "Pelanggan aktif di POS",
    icon: "mdi:account-group-outline",
    tone: "bg-accent/10 text-accent",
    ring: "border-accent/60 bg-accent/5",
    filters: [ACTIVE],
    count: (s) => s.total,
  },
  inLaundry: {
    label: "Cucian di toko",
    hint: "Masih ada order yang belum diambil",
    icon: "mdi:washing-machine",
    tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    ring: "border-sky-500/60 bg-sky-500/5",
    filters: [ACTIVE, { field: "inLaundry", value: true }],
    count: (s) => s.inLaundry,
  },
  unpaid: {
    label: "Belum lunas",
    hint: "Punya tagihan bayar saat ambil",
    icon: "mdi:cash-clock",
    tone: "bg-warning/15 text-warning",
    ring: "border-warning/60 bg-warning/5",
    filters: [ACTIVE, { field: "unpaid", value: true }],
    count: (s) => s.unpaid,
  },
  neverOrdered: {
    label: "Belum pernah order",
    hint: "Terdaftar tapi belum ada transaksi",
    icon: "mdi:account-plus-outline",
    tone: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    ring: "border-violet-500/60 bg-violet-500/5",
    filters: [ACTIVE, { field: "neverOrdered", value: true }],
    count: (s) => s.neverOrdered,
  },
  inactive: {
    label: "Dihapus di POS",
    hint: "Bisa dipulihkan dari halaman detail",
    icon: "mdi:account-off-outline",
    tone: "bg-danger/10 text-danger",
    ring: "border-danger/60 bg-danger/5",
    filters: [{ field: "isActive", value: false }],
    count: (s) => s.inactive,
  },
};

export const CUSTOMER_FILTER_KEYS = Object.keys(CUSTOMER_FILTERS) as CustomerFilterKey[];
