const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const MONTHS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

export function formatShortDate(date: Date, now: Date = new Date()): string {
  const day = date.getDate();
  const month = MONTHS[date.getMonth()] ?? '';
  const year = date.getFullYear();
  return year === now.getFullYear() ? `${day} ${month}` : `${day} ${month} ${year}`;
}

export function formatRelativeTime(isoInstant: string, now: Date = new Date()): string {
  const timestamp = Date.parse(isoInstant);
  if (Number.isNaN(timestamp)) {
    return '';
  }

  const seconds = Math.round((now.getTime() - timestamp) / 1000);

  if (seconds < 45) {
    return 'ahora';
  }
  if (seconds < HOUR) {
    return `hace ${Math.floor(seconds / MINUTE)} min`;
  }
  if (seconds < DAY) {
    return `hace ${Math.floor(seconds / HOUR)} h`;
  }
  if (seconds < 2 * DAY) {
    return 'ayer';
  }

  return formatShortDate(new Date(timestamp), now);
}

export function formatLikeCount(count: number): string {
  const safe = Math.max(0, Math.trunc(count));
  return safe === 1 ? '1 me gusta' : `${safe} me gusta`;
}
