const UNITS = ["B", "KB", "MB", "GB", "TB"];

/** "8,4 MB" */
export function formatBytes(bytes: number) {
  if (!bytes) return "0 B";
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNITS.length - 1);
  const value = bytes / 1024 ** exp;
  return `${value.toLocaleString("id-ID", { maximumFractionDigits: exp === 0 ? 0 : 1 })} ${UNITS[exp]}`;
}

/** "1.234" */
export function formatNumber(n: number) {
  return n.toLocaleString("id-ID");
}

/** "94,6%" */
export function formatPercent(ratio: number, digits = 1) {
  return `${(ratio * 100).toLocaleString("id-ID", { maximumFractionDigits: digits })}%`;
}

/** "38 hari 6 jam", "14 menit" */
export function formatUptime(seconds: number) {
  if (seconds <= 0) return "-";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return h > 0 ? `${d} hari ${h} jam` : `${d} hari`;
  if (h > 0) return m > 0 ? `${h} jam ${m} menit` : `${h} jam`;
  return `${Math.max(m, 1)} menit`;
}

/** "12:03:21" */
export function formatClock(iso: string) {
  return new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export type Tone = "success" | "warning" | "danger";

/** Round-trip time from the API to the database. Neon wakes from sleep slowly. */
export function latencyTone(ms: number): Tone {
  if (ms < 300) return "success";
  if (ms < 1000) return "warning";
  return "danger";
}

/** A healthy OLTP database reads almost everything from memory. */
export function cacheTone(ratio: number): Tone {
  if (ratio >= 0.99) return "success";
  if (ratio >= 0.9) return "warning";
  return "danger";
}

export function usageTone(ratio: number): Tone {
  if (ratio < 0.7) return "success";
  if (ratio < 0.9) return "warning";
  return "danger";
}

/** Schemas Supabase manages itself; hidden from the table list by default. */
export const SYSTEM_SCHEMAS = new Set([
  "auth",
  "storage",
  "realtime",
  "supabase_functions",
  "supabase_migrations",
  "extensions",
  "graphql",
  "graphql_public",
  "net",
  "pgsodium",
  "vault",
  "cron",
  "pgbouncer",
]);

/** Fixed colors for the bucket share bar and its legend (index = bucket order). */
export const SHARE_COLORS = ["bg-accent", "bg-success", "bg-warning", "bg-danger", "bg-muted"];
