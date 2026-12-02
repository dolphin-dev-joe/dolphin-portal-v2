import { useState } from "react";
import { useCustom } from "@refinedev/core";
import { Button, Card, Skeleton, Tabs, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import StatCard, { StatCardGrid } from "@components/stat-card";
import { DatabaseCard } from "@features/global/monitoring/DatabaseCard";
import { DatabaseTables } from "@features/global/monitoring/DatabaseTables";
import { StorageSection } from "@features/global/monitoring/StorageSection";
import type { DatabaseKey, IDatabasesReport, IStorageReport } from "@features/global/monitoring/interfaces";
import { formatBytes, formatClock, formatNumber } from "@features/global/monitoring/format";

type Section = "databases" | "storage";

// Database stats are cheap Postgres catalog reads: refresh them every minute
// while the page is open (paused in a background tab). The storage report
// walks every bucket, so it only refreshes on request (the API caches 1 min).
const DB_REFRESH_MS = 60_000;

function LoadError({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <Card>
      <Card.Content className="flex flex-col items-center gap-3 py-12 text-center">
        <Icon icon="mdi:alert-circle-outline" width={36} className="text-danger" />
        <Typography type="body" weight="medium">
          Data monitoring gagal dimuat.
        </Typography>
        <Typography type="body-sm" color="muted">
          {message ?? "Periksa koneksi lalu coba lagi."}
        </Typography>
        <Button size="sm" variant="secondary" onPress={onRetry}>
          Coba lagi
        </Button>
      </Card.Content>
    </Card>
  );
}

export default function MonitoringPage() {
  const [section, setSection] = useState<Section>("databases");
  const [selectedDb, setSelectedDb] = useState<DatabaseKey>("pos");
  // A new value asks the API for a fresh storage report instead of its cache.
  const [storageRefresh, setStorageRefresh] = useState<number | null>(null);

  const { result: dbResult, query: dbQuery } = useCustom<{ data: IDatabasesReport }>({
    url: "monitoring/databases",
    method: "get",
    queryOptions: { refetchInterval: DB_REFRESH_MS, placeholderData: (previous) => previous },
    errorNotification: false,
  });
  const { result: storageResult, query: storageQuery } = useCustom<{ data: IStorageReport }>({
    url: "monitoring/storage",
    method: "get",
    config: { query: storageRefresh ? { refresh: storageRefresh } : {} },
    queryOptions: { placeholderData: (previous) => previous },
    errorNotification: false,
  });

  const dbReport = dbResult?.data?.data;
  const storage = storageResult?.data?.data;
  const databases = dbReport?.databases ?? [];
  const online = databases.filter((d) => d.status === "ok");
  const selected = databases.find((d) => d.key === selectedDb && d.status === "ok") ?? online[0];
  const isRefreshing = dbQuery.isFetching || storageQuery.isFetching;

  const refresh = () => {
    void dbQuery.refetch();
    setStorageRefresh(Date.now());
  };

  return (
    <div className="mx-auto max-w-400 space-y-6 p-4 md:p-6 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Typography type="h4">Monitoring Sistem</Typography>
          <Typography type="body-sm" color="muted">
            Kesehatan dan pemakaian tiga database (Portal, Landing Page, POS) dan Supabase Storage.
          </Typography>
        </div>
        <div className="flex items-center gap-3">
          {dbReport && (
            <Typography type="body-xs" color="muted" className="tabular-nums">
              Dicek {formatClock(dbReport.checkedAt)}
            </Typography>
          )}
          <Button size="sm" variant="secondary" onPress={refresh} isPending={isRefreshing}>
            {!isRefreshing && <Icon icon="mdi:refresh" width={16} />}
            Refresh
          </Button>
        </div>
      </div>

      <StatCardGrid>
        <StatCard
          title="Database online"
          value={dbReport ? `${online.length} / ${databases.length}` : "…"}
          icon={<Icon icon="mdi:database-check-outline" width={24} />}
          bgColor={
            dbReport && online.length < databases.length
              ? "bg-red-100 dark:bg-red-400/10"
              : "bg-green-100 dark:bg-green-400/10"
          }
          textColor={
            dbReport && online.length < databases.length
              ? "text-red-600 dark:text-red-400"
              : "text-green-600 dark:text-green-400"
          }
          delay={0.05}
        />
        <StatCard
          title="Total ukuran database"
          value={dbReport ? formatBytes(databases.reduce((s, d) => s + d.sizeBytes, 0)) : "…"}
          icon={<Icon icon="mdi:harddisk" width={24} />}
          bgColor="bg-blue-100 dark:bg-blue-400/10"
          textColor="text-blue-600 dark:text-blue-400"
          delay={0.1}
        />
        <StatCard
          title="Koneksi aktif"
          value={dbReport ? formatNumber(online.reduce((s, d) => s + d.connections.total, 0)) : "…"}
          icon={<Icon icon="mdi:lan-connect" width={24} />}
          bgColor="bg-purple-100 dark:bg-purple-400/10"
          textColor="text-purple-600 dark:text-purple-400"
          delay={0.15}
        />
        <StatCard
          title="Storage terpakai"
          value={storage?.status === "ok" ? formatBytes(storage.sizeBytes) : storage ? "-" : "…"}
          icon={<Icon icon="mdi:folder-multiple-image" width={24} />}
          bgColor="bg-amber-100 dark:bg-amber-400/10"
          textColor="text-amber-600 dark:text-amber-400"
          delay={0.2}
        />
      </StatCardGrid>

      <Tabs selectedKey={section} onSelectionChange={(key) => setSection(key as Section)}>
        <Tabs.ListContainer>
          <Tabs.List aria-label="Bagian monitoring">
            <Tabs.Tab id="databases">
              <span className="flex items-center gap-2">
                <Icon icon="mdi:database" className="size-4" />
                Database
              </span>
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="storage">
              <Tabs.Separator />
              <span className="flex items-center gap-2">
                <Icon icon="mdi:cloud-outline" className="size-4" />
                Storage
              </span>
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>

        <Tabs.Panel id="databases" className="space-y-6 pt-4">
          {dbReport ? (
            <>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                {databases.map((db) => (
                  <DatabaseCard
                    key={db.key}
                    db={db}
                    isSelected={selected?.key === db.key}
                    onShowTables={() => setSelectedDb(db.key)}
                  />
                ))}
              </div>
              {selected && <DatabaseTables key={selected.key} db={selected} />}
            </>
          ) : dbQuery.isError ? (
            <LoadError message={dbQuery.error?.message} onRetry={() => void dbQuery.refetch()} />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-96 rounded-3xl" />
              ))}
            </div>
          )}
        </Tabs.Panel>

        <Tabs.Panel id="storage" className="pt-4">
          {storage ? (
            <StorageSection report={storage} />
          ) : storageQuery.isError ? (
            <LoadError message={storageQuery.error?.message} onRetry={() => void storageQuery.refetch()} />
          ) : (
            <div className="space-y-4">
              <Skeleton className="h-36 rounded-3xl" />
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-96 rounded-3xl" />
                ))}
              </div>
            </div>
          )}
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
