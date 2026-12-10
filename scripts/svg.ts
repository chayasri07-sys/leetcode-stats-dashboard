import { buildHeatmap } from '../shared/heatmap.js';
import type { LeetCodeStats } from '../shared/types.js';

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const LEVELS = ['#1c232c', '#0f4d2a', '#157a3c', '#2cbb5d', '#5be584'];
const BG = '#0d1117';
const BORDER = '#2a323c';
const TEXT = '#e6edf3';
const MUTED = '#8b97a5';
const GREEN = '#2cbb5d';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nf = (n: number | null) => (n === null ? 'Unavailable' : n.toLocaleString('en-US'));

export function renderCard(s: LeetCodeStats): string {
  const rows = [
    { label: 'Easy', value: s.solved.easy, total: s.totals?.easy ?? null, color: '#00b8a3' },
    { label: 'Medium', value: s.solved.medium, total: s.totals?.medium ?? null, color: '#ffc01e' },
    { label: 'Hard', value: s.solved.hard, total: s.totals?.hard ?? null, color: '#ef4743' },
  ];
  const bars = rows
    .map((r, i) => {
      const y = 78 + i * 38;
      const pct = r.total ? Math.min(1, r.value / r.total) : 0;
      return `<text x="250" y="${y}" fill="${TEXT}" font-size="14" font-weight="600">${r.label}</text>
  <text x="520" y="${y}" fill="${MUTED}" font-size="13" text-anchor="end">${nf(r.value)}${r.total ? ` / ${nf(r.total)}` : ''}</text>
  <rect x="250" y="${y + 8}" width="270" height="6" rx="3" fill="${LEVELS[0]}"/>
  <rect x="250" y="${y + 8}" width="${Math.max(pct * 270, r.value > 0 ? 4 : 0)}" height="6" rx="3" fill="${r.color}"/>`;
    })
    .join('\n  ');

  const facts: [string, string][] = [
    ['Submissions', nf(s.totalSubmissions)],
    ['Acceptance', s.acceptanceRate === null ? 'Unavailable' : `${s.acceptanceRate}%`],
    ['Ranking', s.ranking === null ? 'Unavailable' : `#${nf(s.ranking)}`],
    ['Contest rating', s.contest ? nf(s.contest.rating) : 'Unavailable'],
    ['Current streak', s.currentStreak === null ? 'Unavailable' : `${s.currentStreak} d`],
    ['Max streak', s.maxStreak === null ? 'Unavailable' : `${s.maxStreak} d`],
  ];
  const factText = facts
    .map(([k, v], i) => {
      const y = 70 + i * 22;
      return `<text x="570" y="${y}" fill="${MUTED}" font-size="13">${k}</text>
  <text x="790" y="${y}" fill="${TEXT}" font-size="13" font-weight="600" text-anchor="end">${esc(v)}</text>`;
    })
    .join('\n  ');

  const updated = s.fetchedAt.slice(0, 10);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="830" height="210" viewBox="0 0 830 210" font-family="${FONT}" role="img" aria-label="LeetCode statistics for ${esc(s.username)}">
  <title>LeetCode statistics for ${esc(s.username)}</title>
  <rect x="0.5" y="0.5" width="829" height="209" rx="12" fill="${BG}" stroke="${BORDER}"/>
  <text x="30" y="40" fill="${MUTED}" font-size="14">LeetCode · ${esc(s.username)}</text>
  <text x="30" y="118" fill="${GREEN}" font-size="64" font-weight="800">${nf(s.solved.all)}</text>
  <text x="30" y="146" fill="${TEXT}" font-size="15">problems solved${s.totals ? ` of ${nf(s.totals.all)}` : ''}</text>
  <line x1="225" y1="30" x2="225" y2="180" stroke="${BORDER}"/>
  <line x1="545" y1="30" x2="545" y2="180" stroke="${BORDER}"/>
  ${bars}
  ${factText}
  <text x="30" y="190" fill="${MUTED}" font-size="11">Updated ${updated} (UTC)</text>
</svg>
`;
}

export function renderHeatmap(s: LeetCodeStats): string {
  const { weeks, months, total } = buildHeatmap(s.calendar, new Date(s.fetchedAt));
  const cell = 11, gap = 3, left = 34, top = 44;
  const width = left + weeks.length * (cell + gap) + 20;
  const height = top + 7 * (cell + gap) + 44;

  const monthText = months
    .map((m) => `<text x="${left + m.index * (cell + gap)}" y="${top - 8}" fill="${MUTED}" font-size="11">${m.label}</text>`)
    .join('');
  const dayText = [1, 3, 5]
    .map((d) => `<text x="4" y="${top + d * (cell + gap) + cell - 1}" fill="${MUTED}" font-size="10">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]}</text>`)
    .join('');
  const cells = weeks
    .map((week, wi) =>
      week
        .map((c, di) =>
          c
            ? `<rect x="${left + wi * (cell + gap)}" y="${top + di * (cell + gap)}" width="${cell}" height="${cell}" rx="2" fill="${LEVELS[c.level]}"><title>${c.count} submission${c.count === 1 ? '' : 's'} on ${c.date}</title></rect>`
            : '',
        )
        .join(''),
    )
    .join('\n  ');

  const ly = top + 7 * (cell + gap) + 14;
  const legendX = width - 20 - (5 * (cell + gap) + 60);
  const legend =
    `<text x="${legendX}" y="${ly + 9}" fill="${MUTED}" font-size="10">Less</text>` +
    LEVELS.map((c, i) => `<rect x="${legendX + 28 + i * (cell + gap)}" y="${ly}" width="${cell}" height="${cell}" rx="2" fill="${c}"/>`).join('') +
    `<text x="${legendX + 28 + 5 * (cell + gap) + 2}" y="${ly + 9}" fill="${MUTED}" font-size="10">More</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${FONT}" role="img" aria-label="LeetCode submission heatmap, ${total} submissions in the last 12 months">
  <title>${total} LeetCode submissions in the last 12 months</title>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${BG}" stroke="${BORDER}"/>
  <text x="${left}" y="20" fill="${TEXT}" font-size="13" font-weight="600">${total.toLocaleString('en-US')} submissions in the last 12 months</text>
  ${monthText}${dayText}
  ${cells}
  ${legend}
</svg>
`;
}
