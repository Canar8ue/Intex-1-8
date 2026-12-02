const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Formats an ISO timestamp or YYYY-MM-DD date string into a concise human-readable date
 * such as "Dec 2, 2026". Passes through friendly labels like "Nov 2026" unchanged.
 */
export function formatDisplayDate(raw?: string | null): string {
  const val = (raw ?? "").trim();
  if (!val) return "";

  const ymd = /^(\d{4})-(\d{2})-(\d{2})/.exec(val);
  if (ymd) {
    const year = Number(ymd[1]);
    const monthIdx = Number(ymd[2]) - 1;
    const day = Number(ymd[3]);
    if (monthIdx >= 0 && monthIdx < 12 && day >= 1 && day <= 31) {
      return `${MONTHS[monthIdx]} ${day}, ${year}`;
    }
  }

  const parsed = new Date(val);
  if (!Number.isNaN(parsed.getTime()) && val.includes("T")) {
    return `${MONTHS[parsed.getUTCMonth()]} ${parsed.getUTCDate()}, ${parsed.getUTCFullYear()}`;
  }

  return val;
}
