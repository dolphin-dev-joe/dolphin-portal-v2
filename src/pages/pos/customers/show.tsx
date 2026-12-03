import { EmptyState, Skeleton, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useOne, useParsed } from "@refinedev/core";
import DataTable from "@components/table";
import { ActionButton } from "@components/table/types";
import { CustomerOpenOrders } from "@features/pos/customers/CustomerOpenOrders";
import { CustomerProfileCard } from "@features/pos/customers/CustomerProfileCard";
import { CustomerStats } from "@features/pos/customers/CustomerStats";
import type { IPosCustomer } from "@features/pos/customers/interfaces";
import {
  columnsPosTransaction,
  transactionExportOptions,
} from "@features/pos/transactions/columns";
import type { IPosTransaction } from "@features/pos/transactions/interfaces";
import { useWhatsAppRowAction } from "@features/pos/transactions/whatsapp";

// Every row is this customer's: the name column adds nothing.
const historyColumns = columnsPosTransaction.filter((c) => c.key !== "customerName");

export default function PosCustomerShowPage() {
  const { id } = useParsed();
  const whatsAppAction = useWhatsAppRowAction();
  const { result: customer, query } = useOne<IPosCustomer>({
    resource: "pos-customers",
    id,
  });

  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (!customer) {
    return (
      <EmptyState className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <Icon icon="mdi:account-alert-outline" width={40} className="text-danger" />
        <Typography type="body" color="muted">
          Pelanggan tidak ditemukan.
        </Typography>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      <CustomerProfileCard customer={customer} />
      <CustomerStats customer={customer} />
      <CustomerOpenOrders customerId={customer.id} />

      <section className="space-y-2">
        <Typography type="body-xs" color="muted" weight="semibold" className="uppercase tracking-wide">
          Riwayat transaksi
        </Typography>
        <DataTable<IPosTransaction>
          resource="pos-transactions"
          description="Semua order pelanggan ini dari semua tablet, yang terbaru di atas."
          columns={historyColumns}
          withSearch
          permanentFilters={[{ field: "customerId", value: customer.id }]}
          actionColumns={[ActionButton.Show]}
          customRowActionButtons={[whatsAppAction]}
          exportOptions={transactionExportOptions(
            `transaksi-${customer.name.trim().toLowerCase().replace(/\s+/g, "-")}`,
            `Riwayat Transaksi — ${customer.name}`,
          )}
        />
      </section>
    </div>
  );
}
