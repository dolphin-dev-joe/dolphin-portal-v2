import { formatDateShort } from "@utils/date";
import { normalizePhone } from "@features/pos/transactions/whatsapp";

/** Up to two initials: "Bu Ani Lestari" → "BA", "citra" → "C" (same as the POS). */
export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const head = (s: string) => Array.from(s)[0] ?? "";
  return (head(parts[0]) + (parts[1] ? head(parts[1]) : "")).toUpperCase();
}

/**
 * Avatar colors. Each customer always gets the same one (hash of the name,
 * like the POS), so a face is easier to spot again in the list.
 */
const AVATAR_TONES = [
  "bg-sky-500/15 text-sky-700 ring-sky-500/30 dark:text-sky-300",
  "bg-emerald-500/15 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300",
  "bg-amber-500/15 text-amber-700 ring-amber-500/30 dark:text-amber-300",
  "bg-violet-500/15 text-violet-700 ring-violet-500/30 dark:text-violet-300",
  "bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300",
  "bg-teal-500/15 text-teal-700 ring-teal-500/30 dark:text-teal-300",
  "bg-indigo-500/15 text-indigo-700 ring-indigo-500/30 dark:text-indigo-300",
  "bg-orange-500/15 text-orange-700 ring-orange-500/30 dark:text-orange-300",
] as const;

/** Soft wash behind the profile header, in the avatar's color. */
const PROFILE_WASHES = [
  "from-sky-500/15",
  "from-emerald-500/15",
  "from-amber-500/15",
  "from-violet-500/15",
  "from-rose-500/15",
  "from-teal-500/15",
  "from-indigo-500/15",
  "from-orange-500/15",
] as const;

function toneIndex(name: string) {
  let h = 0;
  for (const ch of name.trim().toLowerCase()) {
    h = (h * 31 + (ch.codePointAt(0) ?? 0)) & 0x7fffffff;
  }
  return h % AVATAR_TONES.length;
}

export const avatarToneOf = (name: string) => AVATAR_TONES[toneIndex(name)];
export const profileWashOf = (name: string) => PROFILE_WASHES[toneIndex(name)];

/** "hari ini", "kemarin", "3 hari lalu", then the date (same as the POS). */
export function formatDaysAgo(value: string) {
  const d = new Date(value);
  const now = new Date();
  const days = Math.round(
    (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
      Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) /
      86_400_000,
  );
  if (days <= 0) return "Hari ini";
  if (days === 1) return "Kemarin";
  if (days <= 30) return `${days} hari lalu`;
  return formatDateShort(value);
}

/** "081234567890" → "0812-3456-7890". Other formats are shown as stored. */
export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!/^0\d{8,}$/.test(digits)) return phone;
  return [digits.slice(0, 4), digits.slice(4, 8), digits.slice(8)].filter(Boolean).join("-");
}

/** wa.me chat link, or null without a usable number. */
export function whatsAppChatUrl(phone?: string | null) {
  const number = normalizePhone(phone ?? "");
  return number ? `https://wa.me/${number}` : null;
}

/** Short rupiah for badges: 56000 → "Rp 56rb", 1250000 → "Rp 1,25jt". */
export function formatCompactIDR(value: string | number) {
  const n = Number(value) || 0;
  const fmt = (v: number) => v.toLocaleString("id-ID", { maximumFractionDigits: 2 });
  if (Math.abs(n) >= 1_000_000) return `Rp ${fmt(n / 1_000_000)}jt`;
  if (Math.abs(n) >= 1_000) return `Rp ${fmt(Math.round(n / 1_000))}rb`;
  return `Rp ${fmt(n)}`;
}
