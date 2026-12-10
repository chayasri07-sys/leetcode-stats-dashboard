export const UNAVAILABLE = 'Unavailable';

const nf = new Intl.NumberFormat('en-US');

export const num = (n: number | null | undefined) => (n == null ? UNAVAILABLE : nf.format(n));
export const pct = (n: number | null | undefined) => (n == null ? UNAVAILABLE : `${n}%`);
export const days = (n: number | null | undefined) =>
  n == null ? UNAVAILABLE : `${nf.format(n)} ${n === 1 ? 'day' : 'days'}`;

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
