const taka = new Intl.NumberFormat("en-BD", { minimumFractionDigits: 2, trailingZeroDisplay: "stripIfInteger" });

/** 120000 paisa is ৳1,200 and 120050 is ৳1,200.50 */
export const money = (paisa: number) => `${paisa < 0 ? "-" : ""}৳${taka.format(Math.abs(paisa) / 100)}`;
export const toPaisa = (value: string | number) => Math.round(Number(value || 0) * 100);
export const toTaka = (paisa: number) => String(paisa / 100);

/** Today in Bangladesh, as YYYY-MM-DD, whatever the computer's own time zone is. */
export const today = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);
export const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

const asDate = (date: string) => new Date(`${date.slice(0, 10)}T00:00:00Z`);
export const formatDate = (date: string) => asDate(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const formatDay = (date: string) => asDate(date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
export const weekday = (date: string) => asDate(date).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
export const shortDate = (date: string) => asDate(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
/** For moments like "created at": an ISO time, shown in Bangladesh time. */
export const formatMoment = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" });
export const momentDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
/** 16:20 is 4:20 pm */
export function formatTime(time: string) {
  const hour = Number(time.slice(0, 2));
  return `${hour % 12 || 12}:${time.slice(3)} ${hour < 12 ? "am" : "pm"}`;
}

export function age(dateOfBirth: string) {
  const now = today();
  const years = Number(now.slice(0, 4)) - Number(dateOfBirth.slice(0, 4)) - (now.slice(5) < dateOfBirth.slice(5) ? 1 : 0);
  return years < 1 ? "under 1 year" : `${years} ${years === 1 ? "year" : "years"}`;
}
/** "sample_collected" is "Sample collected" */
export const label = (key: string) => (key.charAt(0).toUpperCase() + key.slice(1)).replaceAll("_", " ");
export const initials = (name: string) => name.replace(/^Dr\.?\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export const fileSize = (bytes: number) => (bytes < 1_048_576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1_048_576).toFixed(1)} MB`);
