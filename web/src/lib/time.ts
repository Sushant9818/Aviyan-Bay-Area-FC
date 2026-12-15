// Tournament runs on Pacific time. Dates are stored as UTC instants.
const TZ = "America/Los_Angeles";

// Offset of Pacific time from UTC at a given instant, in minutes (negative west of UTC).
function pacificOffsetMinutes(instant: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - instant.getTime()) / 60000);
}

// Converts a value from <input type="datetime-local"> (Pacific wall time) to a UTC Date.
export function fromPacificInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const naiveUtc = new Date(`${value}:00Z`);
  const offset = pacificOffsetMinutes(naiveUtc);
  return new Date(naiveUtc.getTime() - offset * 60000);
}

// Formats a Date for <input type="datetime-local"> in Pacific time.
export function toPacificInput(date: Date | null | undefined): string {
  if (!date) return "";
  const offset = pacificOffsetMinutes(date);
  const local = new Date(date.getTime() + offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function formatPacific(date: Date, opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...opts }).format(date);
}

export function formatKickoff(date: Date) {
  return formatPacific(date, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " PT";
}

export function formatDay(date: Date) {
  return formatPacific(date, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

// Whole years between a birth date and a reference date.
export function ageOn(dateOfBirth: Date, ref: Date) {
  let age = ref.getUTCFullYear() - dateOfBirth.getUTCFullYear();
  const m = ref.getUTCMonth() - dateOfBirth.getUTCMonth();
  if (m < 0 || (m === 0 && ref.getUTCDate() < dateOfBirth.getUTCDate())) age--;
  return age;
}
