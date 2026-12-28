/** Every date and time in the application is shown and entered in the club's time zone. */
const CLUB_TIME_ZONE = "Europe/Madrid";

const LOCALE = "es-ES";
/** Go serializes an empty `time.Time` as year 1. */
const EMPTY_DATE_PREFIX = "0001-01-01";

const dateFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeZone: "UTC" });
const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: CLUB_TIME_ZONE,
});
const calendarFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: CLUB_TIME_ZONE,
  hourCycle: "h23",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
const timeFormat = new Intl.DateTimeFormat(LOCALE, {
  timeStyle: "short",
  timeZone: CLUB_TIME_ZONE,
});
const weekdayFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: CLUB_TIME_ZONE,
  weekday: "long",
});
const dayAndMonthFormat = new Intl.DateTimeFormat(LOCALE, {
  timeZone: CLUB_TIME_ZONE,
  day: "numeric",
  month: "long",
});
const clubPartsFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: CLUB_TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function isEmptyDate(value: string | undefined): value is undefined | "" {
  return !value || value.startsWith(EMPTY_DATE_PREFIX);
}

/** Formats a calendar date, such as a season start, that the API stores as UTC midnight. */
export function formatDate(value: string | undefined): string {
  return isEmptyDate(value) ? "—" : dateFormat.format(new Date(value));
}

/** Formats an instant, such as a kickoff, in the club's time zone. */
export function formatDateTime(value: string | undefined): string {
  return isEmptyDate(value) ? "—" : dateTimeFormat.format(new Date(value));
}

/** For example, "19:42". */
export function formatTime(value: string): string {
  return timeFormat.format(new Date(value));
}

/** Parts of an instant, in the club's time zone, for the calendar of matches. */
export function calendarParts(value: string) {
  const parts = Object.fromEntries(
    calendarFormat.formatToParts(new Date(value)).map((part) => [part.type, part.value]),
  );
  return {
    day: parts.day,
    month: parts.month?.replace(".", "").toUpperCase(),
    time: `${parts.hour}:${parts.minute}`,
  };
}

/** Days from `now` to an instant, counted in the club's calendar. */
export function daysUntil(value: string, now: Date): number {
  const day = (instant: string) => Date.parse(toDateInput(toDateTimeInput(instant)));
  return Math.round((day(value) - day(now.toISOString())) / 86_400_000);
}

/** For example, "sábado". */
export function weekday(value: string): string {
  return weekdayFormat.format(new Date(value));
}

/** For example, "10 de enero". */
export function dayAndMonth(value: string): string {
  return dayAndMonthFormat.format(new Date(value));
}

/** API date → value of an `<input type="date">`. */
export function toDateInput(value: string | undefined): string {
  return isEmptyDate(value) ? "" : value.slice(0, 10);
}

/** Value of an `<input type="date">` → API date. */
export function fromDateInput(value: string): string {
  return `${value}T00:00:00Z`;
}

/** API instant → value of an `<input type="datetime-local">` in the club's time zone. */
export function toDateTimeInput(value: string | undefined): string {
  if (isEmptyDate(value)) return "";
  const parts = Object.fromEntries(
    clubPartsFormat.formatToParts(new Date(value)).map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** Value of an `<input type="datetime-local">` in the club's time zone → API instant. */
export function fromDateTimeInput(value: string): string {
  const target = Date.parse(`${value}Z`);
  const offsetAt = (instant: number) =>
    Date.parse(`${toDateTimeInput(new Date(instant).toISOString())}Z`) - instant;

  // The second pass corrects the offset when a clock change falls between both instants
  const estimate = target - offsetAt(target);
  return new Date(target - offsetAt(estimate)).toISOString();
}

/** Age on the given day of someone born on an API date. */
export function ageAt(birthDate: string, day: Date): number {
  const [year = 0, month = 0, date = 0] = birthDate.slice(0, 10).split("-").map(Number);
  const hadBirthday =
    day.getUTCMonth() + 1 > month || (day.getUTCMonth() + 1 === month && day.getUTCDate() >= date);
  return day.getUTCFullYear() - year - (hadBirthday ? 0 : 1);
}
