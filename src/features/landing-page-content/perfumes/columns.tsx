import { Chip } from "@heroui/react";
import { Icon } from "@iconify/react";
import { ColumnTable } from "@components/table/types";
import { IPerfume, isShownOnWebsite } from "./interfaces";

export const columnsPerfume: ColumnTable<IPerfume>[] = [
  {
    key: "category",
    title: "Kategori",
    render(item) {
      return item.category?.name || "-";
    },
  },
  {
    key: "name",
    title: "Nama",
    render: (item) => (
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        {item.name}
        {item.posPerfumeId && (
          <Chip size="sm" variant="soft" color="accent">
            <Icon icon="mdi:link-variant" width={12} />
            <Chip.Label>POS</Chip.Label>
          </Chip>
        )}
      </span>
    ),
    tooltip: "Label POS = nama dan ketersediaan mengikuti parfum POS, diubah di Kasir (POS) → Katalog & Harga → Parfum.",
  },
  {
    key: "nameEn",
    title: "Nama (EN)",
  },
  {
    key: "isActive",
    title: "Website",
    render: (item) =>
      isShownOnWebsite(item) ? (
        <Chip size="sm" variant="soft" color="success">Tampil</Chip>
      ) : item.posIsActive === false ? (
        <Chip size="sm" variant="soft" color="warning">Nonaktif di POS</Chip>
      ) : (
        <Chip size="sm" variant="soft" color="danger">Disembunyikan</Chip>
      ),
  },
  {
    key: "sortOrder",
    title: "Urutan",
  },
];
