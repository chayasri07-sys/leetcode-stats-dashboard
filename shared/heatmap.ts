export type Level = 0 | 1 | 2 | 3 | 4;

export interface HeatCell {
  date: string; // YYYY-MM-DD (UTC)
  count: number;
  level: Level;
}

export interface Heatmap {
  /** Each week has 7 slots (Sunday..Saturday); null = outside the 12-month window. */
  weeks: (HeatCell | null)[][];
  months: { index: number; label: string }[];
  total: number;
}

export const levelFor = (count: number): Level =>
  count <= 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4;

const DAY = 86_400_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Builds a GitHub-style grid covering the 365 days up to (and including) today. */
export function buildHeatmap(calendar: Record<string, number>, now: Date = new Date()): Heatmap {
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const start = end - 364 * DAY;
  const gridStart = start - new Date(start).getUTCDay() * DAY; // back up to Sunday

  const weeks: (HeatCell | null)[][] = [];
  let total = 0;
  for (let w = gridStart; w <= end; w += 7 * DAY) {
    const week: (HeatCell | null)[] = [];
    for (let d = 0; d < 7; d++) {
      const ms = w + d * DAY;
      if (ms < start || ms > end) {
        week.push(null);
        continue;
      }
      const date = new Date(ms).toISOString().slice(0, 10);
      const count = calendar[date] ?? 0;
      total += count;
      week.push({ date, count, level: levelFor(count) });
    }
    weeks.push(week);
  }

  const raw: { index: number; label: string }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, index) => {
    const first = week.find((c) => c !== null);
    if (!first) return;
    const month = Number(first.date.slice(5, 7)) - 1;
    if (month !== lastMonth) {
      raw.push({ index, label: MONTHS[month] });
      lastMonth = month;
    }
  });
  // Drop a label that would overlap the next one.
  const months = raw.filter((m, i) => i === raw.length - 1 || raw[i + 1].index - m.index >= 3);

  return { weeks, months, total };
}
