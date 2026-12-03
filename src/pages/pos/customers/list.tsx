import { useState } from "react";
import DataTable from "@components/table";
import { ActionButton } from "@components/table/types";
import { columnsPosCustomer, customerExportOptions } from "@features/pos/customers/columns";
import { CustomerFilterTiles } from "@features/pos/customers/CustomerFilterTiles";
import { CUSTOMER_FILTERS, type CustomerFilterKey } from "@features/pos/customers/filters";
import type { IPosCustomer } from "@features/pos/customers/interfaces";
import { customerWhatsAppAction } from "@features/pos/customers/whatsapp";

export default function PosCustomersListPage() {
  const [filter, setFilter] = useState<CustomerFilterKey>("all");
  const cfg = CUSTOMER_FILTERS[filter];

  return (
    <div className="flex flex-col gap-4">
      <CustomerFilterTiles selected={filter} onSelect={setFilter} />
      <DataTable<IPosCustomer>
        resource="pos-customers"
        description={
          filter === "all"
            ? "Pelanggan yang dibuat kasir di POS, yang terakhir datang paling atas. Buka detail untuk melihat cucian di toko dan riwayat transaksinya."
            : `${cfg.label}: ${cfg.hint.toLowerCase()}.`
        }
        columns={columnsPosCustomer}
        withSearch
        permanentFilters={cfg.filters}
        // Like the POS: customers seen most recently first.
        sorters={[{ field: "lastOrderAt", order: "desc" }]}
        actionColumns={[ActionButton.Show]}
        customRowActionButtons={[customerWhatsAppAction]}
        exportOptions={customerExportOptions(
          filter === "all" ? "pelanggan-pos" : `pelanggan-pos-${filter}`,
          filter === "all" ? "Pelanggan POS" : `Pelanggan POS — ${cfg.label}`,
        )}
      />
    </div>
  );
}
