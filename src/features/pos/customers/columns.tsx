import { Chip } from "@heroui/react";
import { Icon } from "@iconify/react";
import type { ColumnTable, DataTableExportOptions } from "@components/table/types";
import { formatIDR } from "@features/pos/transactions/config";
import { formatDateTimeShort } from "@utils/date";
import { CustomerAvatar } from "./CustomerAvatar";
import type { IPosCustomer } from "./interfaces";
import { formatCompactIDR, formatDaysAgo, formatPhone } from "./utils";

/** Laundry in store / unpaid badges, as on the POS customer list. */
export function CustomerActivityBadges({ customer }: { customer: IPosCustomer }) {
  const open = customer.openCount ?? 0;
  const unpaid = customer.unpaidCount ?? 0;
  if (open === 0 && unpaid === 0) return <span className="text-muted">-</span>;
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {open > 0 && (
        <Chip size="sm" variant="soft" color="accent">
          <Icon icon="mdi:washing-machine" width={14} />
          <Chip.Label>{open} di toko</Chip.Label>
        </Chip>
      )}
      {unpaid > 0 && (
        <Chip size="sm" variant="soft" color="warning">
          <Icon icon="mdi:cash-clock" width={14} />
          <Chip.Label>{formatCompactIDR(customer.unpaidTotal ?? 0)}</Chip.Label>
        </Chip>
      )}
    </span>
  );
}

export const columnsPosCustomer: ColumnTable<IPosCustomer>[] = [
  {
    key: "name",
    title: "Pelanggan",
    // Spans only: the card view puts this cell inside a paragraph.
    render: (item) => (
      <span className="inline-flex min-w-0 items-center gap-3">
        <CustomerAvatar name={item.name} />
        <span className="flex min-w-0 flex-col">
          <span className="inline-flex min-w-0 items-center gap-2">
            <span className="truncate font-semibold text-foreground">{item.name}</span>
            {!item.isActive && (
              <Chip size="sm" variant="soft" color="danger">
                <Chip.Label>Dihapus</Chip.Label>
              </Chip>
            )}
          </span>
          <span className="truncate text-xs font-normal text-muted">
            {item.phone ? formatPhone(item.phone) : "Tanpa no. HP"}
          </span>
        </span>
      </span>
    ),
  },
  {
    key: "lastOrderAt",
    title: "Terakhir Datang",
    tooltip: "Order terakhir pelanggan ini, dari semua tablet.",
    export: { format: "datetime" },
    render: (item) =>
      item.lastOrderAt ? (
        <span title={formatDateTimeShort(item.lastOrderAt)}>
          {formatDaysAgo(item.lastOrderAt)}
        </span>
      ) : (
        <span className="text-muted">Belum pernah</span>
      ),
  },
  {
    key: "orderCount",
    title: "Order",
    align: "center",
    tooltip: "Jumlah order, tidak termasuk yang dibatalkan.",
    export: { format: "number" },
    render: (item) => <span className="tabular-nums">{item.orderCount ?? "-"}</span>,
  },
  {
    key: "openCount",
    title: "Aktivitas",
    tooltip: "Cucian yang masih di toko dan tagihan yang belum lunas.",
    export: { title: "Cucian di Toko", format: "number" },
    render: (item) => <CustomerActivityBadges customer={item} />,
  },
  {
    key: "totalSpent",
    title: "Total Belanja",
    align: "end",
    export: { format: "currency" },
    render: (item) => (
      <span className="tabular-nums">
        {item.totalSpent != null ? formatIDR(item.totalSpent) : "-"}
      </span>
    ),
  },
  {
    key: "address",
    title: "Alamat",
    render: (item) => (
      <span className="line-clamp-2 max-w-60 text-muted" title={item.address ?? undefined}>
        {item.address || "-"}
      </span>
    ),
  },
];

export const customerExportOptions = (
  fileName: string,
  title: string,
): DataTableExportOptions<IPosCustomer> => ({
  fileName,
  title,
  extraColumns: [
    { key: "phone", title: "No. HP" },
    { key: "unpaidTotal", title: "Belum Lunas", format: "currency" },
    {
      key: "isActive",
      title: "Status",
      value: (item) => (item.isActive ? "Aktif" : "Dihapus di POS"),
    },
    { key: "createdAt", title: "Terdaftar", format: "datetime" },
  ],
});
