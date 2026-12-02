import type { ReactNode } from "react";
import { Button, Card, Chip, Label, Meter, Typography, cn } from "@heroui/react";
import { Icon } from "@iconify/react";
import { InfoTooltip } from "@components/table/TableTooltip";
import { useCopyToClipboard } from "@hooks/useCopyToClipboard";
import type { IDatabaseHealth } from "./interfaces";
import {
  cacheTone,
  formatBytes,
  formatNumber,
  formatPercent,
  formatUptime,
  latencyTone,
  usageTone,
} from "./format";

const PROVIDER_ICON: Record<string, string> = {
  Supabase: "simple-icons:supabase",
  Neon: "mdi:database-outline",
};

const TONE_TEXT = { success: "text-success", warning: "text-warning", danger: "text-danger" } as const;

function Metric({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="min-w-0 space-y-0.5">
      <Typography type="body-xs" color="muted" className="flex items-center gap-1">
        {label}
        {hint && <InfoTooltip content={hint} />}
      </Typography>
      <Typography type="body-sm" weight="semibold" className="truncate tabular-nums">
        {value}
      </Typography>
    </div>
  );
}

interface DatabaseCardProps {
  db: IDatabaseHealth;
  isSelected: boolean;
  onShowTables: () => void;
}

/** Health of one database: reachability, size, connections, cache and transactions. */
export function DatabaseCard({ db, isSelected, onShowTables }: DatabaseCardProps) {
  const copy = useCopyToClipboard();
  const isUp = db.status === "ok";
  const conns = db.connections;
  const connRatio = conns.max > 0 ? conns.total / conns.max : 0;
  const userTables = db.tables.length;

  return (
    <Card className={cn("min-w-0 transition-shadow", isSelected && "ring-2 ring-accent/50")}>
      <Card.Header className="flex flex-row items-start justify-between gap-3 p-5 pb-0">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl",
              isUp ? "bg-accent/10 text-accent" : "bg-danger/10 text-danger",
            )}
          >
            <Icon icon={PROVIDER_ICON[db.provider] ?? "mdi:database"} width={22} />
          </div>
          <div className="min-w-0">
            <Card.Title className="truncate">{db.name}</Card.Title>
            <Typography type="body-xs" color="muted" className="truncate">
              {db.provider} · Postgres {db.version ? db.version.split(" ")[0] : "-"}
            </Typography>
          </div>
        </div>
        <Chip color={isUp ? "success" : "danger"} variant="soft" size="sm" className="shrink-0">
          <span className={cn("size-1.5 rounded-full", isUp ? "bg-success animate-pulse" : "bg-danger")} />
          <Chip.Label>{isUp ? "Online" : "Offline"}</Chip.Label>
        </Chip>
      </Card.Header>

      <Card.Content className="space-y-5 p-5">
        <Typography type="body-sm" color="muted" className="line-clamp-2">
          {db.purpose}
        </Typography>

        {!isUp ? (
          <div className="flex items-start gap-2 rounded-xl bg-danger/10 p-3 text-danger">
            <Icon icon="mdi:alert-circle-outline" width={18} className="mt-0.5 shrink-0" />
            <Typography type="body-sm">
              {db.error ?? "Database tidak bisa dihubungi."} Dicoba {formatNumber(Math.round(db.latencyMs))} ms.
            </Typography>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3">
              <Metric label="Ukuran" value={formatBytes(db.sizeBytes)} />
              <Metric
                label="Latensi"
                hint="Waktu bolak-balik API → database. Neon yang baru bangun dari sleep bisa lebih lambat."
                value={
                  <span className={TONE_TEXT[latencyTone(db.latencyMs)]}>
                    {formatNumber(Math.round(db.latencyMs))} ms
                  </span>
                }
              />
              <Metric
                label="Uptime"
                hint="Sejak server Postgres terakhir start. Neon mematikan compute saat idle, jadi angkanya sering kecil."
                value={formatUptime(db.uptimeSeconds)}
              />
            </div>

            <Meter
              value={conns.total}
              maxValue={Math.max(conns.max, 1)}
              color={usageTone(connRatio)}
              size="sm"
              aria-label="Koneksi"
            >
              <div className="flex justify-between gap-2">
                <Label className="text-xs">Koneksi</Label>
                <Typography type="body-xs" color="muted" className="tabular-nums">
                  {formatNumber(conns.total)} / {formatNumber(conns.max)}
                </Typography>
              </div>
              <Meter.Track>
                <Meter.Fill />
              </Meter.Track>
              <Typography type="body-xs" color="muted" className="tabular-nums">
                {conns.active} aktif · {conns.idle} idle
                {conns.idleInTransaction > 0 && (
                  <span className="text-warning"> · {conns.idleInTransaction} idle in transaction</span>
                )}
                {" · "}pool API {db.pool.acquired}/{db.pool.max}
              </Typography>
            </Meter>

            {db.cacheHitRatio !== null && (
              <Meter
                value={db.cacheHitRatio * 100}
                color={cacheTone(db.cacheHitRatio)}
                size="sm"
                aria-label="Cache hit ratio"
              >
                <div className="flex justify-between gap-2">
                  <Label className="text-xs">Cache hit ratio</Label>
                  <Typography type="body-xs" color="muted" className="tabular-nums">
                    {formatPercent(db.cacheHitRatio, 2)}
                  </Typography>
                </div>
                <Meter.Track>
                  <Meter.Fill />
                </Meter.Track>
              </Meter>
            )}

            <div className="grid grid-cols-3 gap-3 rounded-xl bg-default-100/70 p-3">
              <Metric label="Commit" value={formatNumber(db.transactions.commits)} />
              <Metric label="Rollback" value={formatNumber(db.transactions.rollbacks)} />
              <Metric
                label="Deadlock"
                value={
                  <span className={db.transactions.deadlocks > 0 ? "text-danger" : undefined}>
                    {formatNumber(db.transactions.deadlocks)}
                  </span>
                }
              />
            </div>
          </>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-separator pt-4">
          <button
            type="button"
            onClick={() => void copy(db.host, "Host database disalin")}
            className="flex min-w-0 items-center gap-1.5 text-start text-xs text-muted hover:text-foreground"
            title={`${db.host} / ${db.databaseName}`}
          >
            <Icon icon="mdi:server-network" width={14} className="shrink-0" />
            <span className="truncate font-mono">{db.host || "-"}</span>
          </button>
          {isUp && (
            <Button size="sm" variant={isSelected ? "primary" : "secondary"} onPress={onShowTables} className="shrink-0">
              <Icon icon="mdi:table" width={16} />
              {formatNumber(userTables)} tabel
            </Button>
          )}
        </div>
      </Card.Content>
    </Card>
  );
}
