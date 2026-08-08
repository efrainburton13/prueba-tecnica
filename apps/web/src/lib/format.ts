const LOCALE = 'es-PA';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function formatBirthDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleDateString(LOCALE, { day: '2-digit', month: 'long', year: 'numeric' });
}

export function formatAbsoluteDateTime(isoInstant: string): string {
  const date = new Date(isoInstant);
  if (Number.isNaN(date.getTime())) {
    return isoInstant;
  }
  return date.toLocaleString(LOCALE, { dateStyle: 'medium', timeStyle: 'short' });
}

function formatShortDate(timestamp: number, now: number): string {
  const date = new Date(timestamp);
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString(
    LOCALE,
    sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' },
  );
}

export function formatRelativeTime(isoInstant: string, now: number = Date.now()): string {
  const timestamp = Date.parse(isoInstant);
  if (Number.isNaN(timestamp)) {
    return isoInstant;
  }

  const elapsed = Math.max(0, now - timestamp);

  if (elapsed < MINUTE) {
    return 'ahora';
  }
  if (elapsed < HOUR) {
    return `hace ${Math.floor(elapsed / MINUTE)} min`;
  }
  if (elapsed < DAY) {
    return `hace ${Math.floor(elapsed / HOUR)} h`;
  }
  if (elapsed < 2 * DAY) {
    return 'ayer';
  }
  return formatShortDate(timestamp, now);
}
