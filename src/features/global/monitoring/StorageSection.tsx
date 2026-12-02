import { Card, Chip, Typography, cn } from "@heroui/react";
import { Icon } from "@iconify/react";
import { HintTooltip } from "@components/table/TableTooltip";
import { formatDateTimeShort } from "@utils/date";
import type { IStorageBucket, IStorageReport } from "./interfaces";
import { SHARE_COLORS, formatBytes, formatNumber } from "./format";

const shareColor = (index: number) => SHARE_COLORS[index % SHARE_COLORS.length];

/** Short, readable name for a mime type: "application/vnd.android.package-archive" → "APK". */
function typeLabel(type: string) {
  if (type === "application/vnd.android.package-archive") return "APK";
  const [group, sub] = type.split("/");
  if (!sub) return type.toUpperCase();
  if (group === "image" || group === "video" || group === "audio") return sub.toUpperCase();
  return sub;
}

/** One stacked bar of how the total is split between buckets. */
function ShareBar({ buckets, total }: { buckets: IStorageBucket[]; total: number }) {
  return (
    <div className="space-y-3">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-default-100">
        {buckets.map((b, i) =>
          b.sizeBytes > 0 ? (
            <HintTooltip key={b.id} content={`${b.name}: ${formatBytes(b.sizeBytes)}`} className="h-full">
              <div
                className={cn("h-full border-e border-background/60 last:border-e-0", shareColor(i))}
                style={{ width: `${Math.max((b.sizeBytes / total) * 100, 0.75)}%` }}
              />
            </HintTooltip>
          ) : null,
        )}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {buckets.map((b, i) => (
          <div key={b.id} className="flex items-center gap-2 text-sm">
            <span className={cn("size-2.5 rounded-full", shareColor(i))} />
            <span className="font-medium">{b.name}</span>
            <span className="text-muted tabular-nums">
              {formatBytes(b.sizeBytes)} · {total > 0 ? Math.round((b.sizeBytes / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Breakdown({ title, rows, total }: { title: string; rows: { label: string; objects: number; bytes: number }[]; total: number }) {
  if (rows.length === 0) return null;
  const shown = rows.slice(0, 5);
  return (
    <div className="space-y-2">
      <Typography type="body-xs" color="muted" weight="medium" className="uppercase tracking-wide">
        {title}
      </Typography>
      <ul className="space-y-2">
        {shown.map((r) => (
          <li key={r.label} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-mono text-xs">{r.label}</span>
              <span className="shrink-0 text-xs text-muted tabular-nums">
                {formatNumber(r.objects)} file · {formatBytes(r.bytes)}
              </span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-default-100">
              <div
                className="h-full rounded-full bg-accent/70"
                style={{ width: `${total > 0 ? Math.max((r.bytes / total) * 100, 2) : 0}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      {rows.length > shown.length && (
        <Typography type="body-xs" color="muted">
          +{rows.length - shown.length} lainnya
        </Typography>
      )}
    </div>
  );
}

function BucketCard({ bucket, colorIndex }: { bucket: IStorageBucket; colorIndex: number }) {
  return (
    <Card className="min-w-0">
      <Card.Header className="flex flex-row items-start justify-between gap-3 p-5 pb-0">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-default-100">
            <Icon icon="mdi:bucket-outline" width={22} />
            <span className={cn("absolute -end-0.5 -top-0.5 size-3 rounded-full ring-2 ring-surface", shareColor(colorIndex))} />
          </div>
          <div className="min-w-0">
            <Card.Title className="truncate font-mono text-base">{bucket.name}</Card.Title>
            <Typography type="body-xs" color="muted" className="truncate">
              {bucket.purpose || "Bucket lain di project Supabase"}
            </Typography>
          </div>
        </div>
        <Chip size="sm" variant="soft" color={bucket.public ? "warning" : "success"} className="shrink-0">
          <Icon icon={bucket.public ? "mdi:earth" : "mdi:lock-outline"} width={12} />
          <Chip.Label>{bucket.public ? "Publik" : "Privat"}</Chip.Label>
        </Chip>
      </Card.Header>

      <Card.Content className="space-y-5 p-5">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Typography type="body-xs" color="muted">
              Terpakai
            </Typography>
            <Typography type="h5" className="tabular-nums">
              {formatBytes(bucket.sizeBytes)}
            </Typography>
          </div>
          <div>
            <Typography type="body-xs" color="muted">
              File
            </Typography>
            <Typography type="h5" className="tabular-nums">
              {formatNumber(bucket.objects)}
              {bucket.truncated && "+"}
            </Typography>
          </div>
          <div>
            <Typography type="body-xs" color="muted">
              Terbesar
            </Typography>
            <Typography type="h5" className="tabular-nums">
              {formatBytes(bucket.largestBytes)}
            </Typography>
          </div>
        </div>

        {(bucket.error || bucket.truncated) && (
          <div className="flex items-start gap-2 rounded-xl bg-warning/10 p-3 text-warning">
            <Icon icon="mdi:alert-outline" width={18} className="mt-0.5 shrink-0" />
            <Typography type="body-xs">
              {bucket.error
                ? "Sebagian file gagal dibaca, jadi angka di atas belum lengkap."
                : "Bucket ini terlalu besar untuk dihitung semua; angka di atas adalah batas bawah."}
            </Typography>
          </div>
        )}

        <Breakdown
          title="Jenis file"
          total={bucket.sizeBytes}
          rows={bucket.fileTypes.map((t) => ({ label: typeLabel(t.type), objects: t.objects, bytes: t.bytes }))}
        />
        {bucket.folders.some((f) => f.name !== "") && (
          <Breakdown
            title="Folder"
            total={bucket.sizeBytes}
            rows={bucket.folders.map((f) => ({ label: f.name ? `${f.name}/` : "(root)", objects: f.objects, bytes: f.bytes }))}
          />
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-separator pt-4 text-xs">
          <dt className="text-muted">Upload terakhir</dt>
          <dd className="text-end">{bucket.lastUploadAt ? formatDateTimeShort(bucket.lastUploadAt) : "-"}</dd>
          <dt className="text-muted">Batas per file</dt>
          <dd className="text-end">{bucket.fileSizeLimit ? formatBytes(bucket.fileSizeLimit) : "Default project"}</dd>
          <dt className="text-muted">Tipe diizinkan</dt>
          <dd className="truncate text-end" title={bucket.allowedMimeTypes.join(", ")}>
            {bucket.allowedMimeTypes.length ? bucket.allowedMimeTypes.map(typeLabel).join(", ") : "Semua"}
          </dd>
          <dt className="text-muted">Dibuat</dt>
          <dd className="text-end">{formatDateTimeShort(bucket.createdAt)}</dd>
        </dl>
      </Card.Content>
    </Card>
  );
}

/** Supabase Storage: total usage, split per bucket, then one card per bucket. */
export function StorageSection({ report }: { report: IStorageReport }) {
  if (report.status !== "ok") {
    return (
      <Card>
        <Card.Content className="flex flex-col items-center gap-2 py-12 text-center">
          <Icon
            icon={report.status === "down" ? "mdi:cloud-off-outline" : "mdi:cloud-cog-outline"}
            width={36}
            className={report.status === "down" ? "text-danger" : "text-muted"}
          />
          <Typography type="body" weight="medium">
            {report.status === "down" ? "Supabase Storage tidak bisa dihubungi" : "Storage belum dikonfigurasi"}
          </Typography>
          <Typography type="body-sm" color="muted">
            {report.status === "down"
              ? (report.error ?? "Coba lagi sebentar lagi.")
              : "Set SUPABASE_URL dan SUPABASE_STORAGE_KEY di API."}
          </Typography>
        </Card.Content>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <Card.Content className="space-y-5 p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-success/10 text-success">
                <Icon icon="simple-icons:supabase" width={22} />
              </div>
              <div>
                <Typography type="body-xs" color="muted">
                  {report.provider} · <span className="font-mono">{report.host}</span>
                </Typography>
                <Typography type="h4" className="tabular-nums">
                  {formatBytes(report.sizeBytes)}
                </Typography>
              </div>
            </div>
            <Typography type="body-sm" color="muted" className="tabular-nums">
              {formatNumber(report.objects)} file di {report.buckets.length} bucket
            </Typography>
          </div>
          <ShareBar buckets={report.buckets} total={report.sizeBytes} />
        </Card.Content>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {report.buckets.map((b, i) => (
          <BucketCard key={b.id} bucket={b} colorIndex={i} />
        ))}
      </div>
    </div>
  );
}
