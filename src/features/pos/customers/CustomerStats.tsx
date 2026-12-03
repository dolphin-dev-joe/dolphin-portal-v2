import { Icon } from "@iconify/react";
import StatCard, { StatCardGrid } from "@components/stat-card";
import { formatIDR } from "@features/pos/transactions/config";
import type { IPosCustomer } from "./interfaces";
import { formatCompactIDR, formatDaysAgo } from "./utils";

/** Order stats of one customer, from every tablet (the POS only sees its own). */
export function CustomerStats({ customer: c }: { customer: IPosCustomer }) {
  // Older API builds don't send the stats.
  if (c.orderCount === undefined) return null;
  const unpaid = c.unpaidCount ?? 0;

  return (
    <StatCardGrid>
      <StatCard
        title="Total Order"
        value={String(c.orderCount)}
        icon={<Icon icon="mdi:shopping-outline" />}
        bgColor="bg-blue-100 dark:bg-blue-400/10"
        textColor="text-blue-600 dark:text-blue-400"
      />
      <StatCard
        title="Terakhir Datang"
        value={c.lastOrderAt ? formatDaysAgo(c.lastOrderAt) : "Belum pernah"}
        icon={<Icon icon="mdi:calendar-clock-outline" />}
        bgColor="bg-violet-100 dark:bg-violet-400/10"
        textColor="text-violet-600 dark:text-violet-400"
        delay={0.05}
      />
      <StatCard
        title="Cucian di Toko"
        value={String(c.openCount ?? 0)}
        icon={<Icon icon="mdi:washing-machine" />}
        bgColor="bg-sky-100 dark:bg-sky-400/10"
        textColor="text-sky-600 dark:text-sky-400"
        delay={0.1}
      />
      <StatCard
        title={unpaid > 0 ? `Belum Lunas (${unpaid} order)` : "Belum Lunas"}
        value={unpaid === 0 ? "Lunas semua" : formatCompactIDR(c.unpaidTotal ?? 0)}
        icon={<Icon icon={unpaid === 0 ? "mdi:check-decagram" : "mdi:cash-clock"} />}
        bgColor={
          unpaid === 0 ? "bg-green-100 dark:bg-green-400/10" : "bg-amber-100 dark:bg-amber-400/10"
        }
        textColor={
          unpaid === 0 ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400"
        }
        delay={0.15}
      />
      <StatCard
        title="Total Belanja"
        value={formatIDR(c.totalSpent ?? 0)}
        icon={<Icon icon="mdi:cash-multiple" />}
        bgColor="bg-emerald-100 dark:bg-emerald-400/10"
        textColor="text-emerald-600 dark:text-emerald-400"
        delay={0.2}
      />
    </StatCardGrid>
  );
}
