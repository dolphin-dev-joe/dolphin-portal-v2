import { Chip } from "@heroui/react";
import { Icon } from "@iconify/react";
import { ColumnTable } from "@components/table/types";
import { BooleanChip } from "@components/boolean-chip";
import { formatDateTimeShort } from "@utils/date";
import { IPricing } from "./interfaces";

export const columnsPricingItems: ColumnTable<IPricing>[] = [
  {
    key: "categoryName",
    title: "Category",
    render: (item) => item.categoryName ?? "-",
  },
  {
    key: "name",
    title: "Name",
  },
  {
    key: "nameEn",
    title: "Name (En)",
    render: (item) => item.nameEn ?? "-",
  },
  {
    key: "price",
    title: "Price",
    render: (item) => (
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        Rp {Number(item.price).toLocaleString("id-ID")}
        {item.posServiceId && (
          <Chip size="sm" variant="soft" color="accent">
            <Icon icon="mdi:link-variant" width={12} />
            <Chip.Label>POS</Chip.Label>
          </Chip>
        )}
      </span>
    ),
    tooltip: "Label POS = harga mengikuti layanan POS, diubah di Kasir (POS) → Katalog & Harga → Layanan.",
  },
  {
    key: "unit",
    title: "Unit",
  },
  {
    key: "durationText",
    title: "Duration",
    render: (item) => item.durationText ?? "-",
  },
  {
    key: "notes",
    title: "Notes / Layanan",
    render: (item) => item.notes ?? "-",
  },
  {
    key: "sortOrder",
    title: "Sort Order",
  },
  {
    key: "isActive",
    title: "Status",
    render: (item) => <BooleanChip value={item.isActive} />,
  },
  {
    key: "createdAt",
    title: "Created At",
    render: (item) => formatDateTimeShort(String(item.createdAt) || "-"),
  },
];
