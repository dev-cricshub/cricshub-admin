const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const rupees = (n: unknown) => (n == null ? "—" : `₹${inr.format(Number(n))}`);
export const num = (n: unknown) => (n == null ? "0" : inr.format(Number(n)));

/** Backend dates arrive as epoch millis (timestamps) or as epoch millis at midnight (dates). */
export function date(v: unknown, withTime = false): string {
  if (v == null || v === "") return "—";
  const d = new Date(typeof v === "number" ? v : String(v));
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  });
}

export function ago(v: unknown): string {
  if (v == null) return "—";
  const t = typeof v === "number" ? v : new Date(String(v)).getTime();
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 0) return `in ${date(t)}`;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return date(t);
}

/** Days left until a date; negative once it has passed. */
export function daysLeft(v: unknown): number | null {
  if (v == null) return null;
  const t = typeof v === "number" ? v : new Date(String(v)).getTime();
  return Math.ceil((t - Date.now()) / 86400000);
}
