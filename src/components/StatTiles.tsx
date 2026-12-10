import type { LeetCodeStats } from '../../shared/types';
import { num, pct, UNAVAILABLE } from '../lib/format';

interface Tile { label: string; value: string; note: string }

export default function StatTiles({ stats }: { stats: LeetCodeStats }) {
  const c = stats.contest;
  const tiles: Tile[] = [
    {
      label: 'Total submissions',
      value: num(stats.totalSubmissions),
      note: stats.acceptedSubmissions == null ? 'All verdicts' : `${num(stats.acceptedSubmissions)} accepted`,
    },
    { label: 'Acceptance rate', value: pct(stats.acceptanceRate), note: 'Accepted ÷ total submissions' },
    {
      label: 'Ranking',
      value: stats.ranking == null ? UNAVAILABLE : `#${num(stats.ranking)}`,
      note: 'LeetCode site ranking',
    },
    {
      label: 'Contest rating',
      value: c ? num(c.rating) : UNAVAILABLE,
      note: c
        ? `${c.attended} contest${c.attended === 1 ? '' : 's'}${c.globalRanking ? ` · global rank #${num(c.globalRanking)}` : ''}`
        : 'No contest history',
    },
  ];

  return (
    <dl className="tiles">
      {tiles.map((t) => (
        <div className="tile" key={t.label}>
          <dt>{t.label}</dt>
          <dd className={t.value === UNAVAILABLE ? 'is-unavailable' : ''}>{t.value}</dd>
          <p>{t.note}</p>
        </div>
      ))}
    </dl>
  );
}
