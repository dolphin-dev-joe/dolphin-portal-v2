export interface IPosCustomer {
  id: string;
  name: string;
  phone?: string | null;
  address?: string | null;
  /** False once the cashier deleted it on the POS (soft delete). */
  isActive: boolean;
  createdAt: string;
  updatedAt: string | Date;

  // Order stats over every tablet; cancelled orders are not counted.
  // Optional: older API builds don't send them.
  orderCount?: number;
  lastOrderAt?: string | null;
  /** Decimal as text. */
  totalSpent?: string;
  /** Laundry still in store (pending, processing, ready). */
  openCount?: number;
  unpaidCount?: number;
  /** Decimal as text. */
  unpaidTotal?: string;
}

/** GET pos/customers/summary — counts for the filter tiles. */
export interface IPosCustomerSummary {
  total: number;
  inLaundry: number;
  unpaid: number;
  unpaidTotal: string;
  neverOrdered: number;
  inactive: number;
}
