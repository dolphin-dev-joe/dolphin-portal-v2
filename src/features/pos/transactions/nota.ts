import type { IPosTransaction } from "./interfaces";

/** Public nota (receipt) page on the landing site, same link the POS sends. */
const NOTA_BASE_URL = "https://www.dolphin-laundry-kupang.biz.id/nota";

/**
 * The nota link carries the order's random receipt token; orders made before
 * tokens existed are looked up by invoice number instead (see the API's
 * GetByReceiptKey). Mirrors StoreConfig.orderStatusUrl in dolphin_pos.
 */
export function notaUrl(tx: Pick<IPosTransaction, "receiptToken" | "invoiceNumber">): string {
  const key = tx.receiptToken || tx.invoiceNumber;
  return `${NOTA_BASE_URL}/${encodeURIComponent(key)}`;
}
