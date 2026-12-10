import type { LeetCodeStats } from '../../shared/types';
import { num } from '../lib/format';

const ROWS = [
  { key: 'easy', label: 'Easy', color: 'var(--easy)' },
  { key: 'medium', label: 'Medium', color: 'var(--medium)' },
  { key: 'hard', label: 'Hard', color: 'var(--hard)' },
] as const;

const R = 62;
const C = 2 * Math.PI * R;

export default function DifficultyChart({ stats }: { stats: LeetCodeStats }) {
  const { solved, totals } = stats;
  const sum = solved.easy + solved.medium + solved.hard;
  let offset = 0;

  return (
    <section className="panel solved" aria-labelledby="solved-title">
      <h2 id="solved-title">Problems solved</h2>
      <div className="solved-body">
        <figure className="ring" aria-label={`${solved.all} problems solved: ${solved.easy} easy, ${solved.medium} medium, ${solved.hard} hard`}>
          <svg viewBox="0 0 160 160" role="img" aria-hidden="true">
            <circle cx="80" cy="80" r={R} fill="none" stroke="var(--track)" strokeWidth="12" />
            {sum > 0 &&
              ROWS.map((r) => {
                const len = (solved[r.key] / sum) * C;
                const el = (
                  <circle
                    key={r.key} cx="80" cy="80" r={R} fill="none" stroke={r.color} strokeWidth="12"
                    strokeDasharray={`${Math.max(len - 3, 0)} ${C}`} strokeDashoffset={-offset}
                    transform="rotate(-90 80 80)" className="ring-seg"
                  />
                );
                offset += len;
                return el;
              })}
          </svg>
          <figcaption>
            <strong>{num(solved.all)}</strong>
            <span>{totals ? `of ${num(totals.all)}` : 'solved'}</span>
          </figcaption>
        </figure>

        <ul className="bars">
          {ROWS.map((r) => {
            const total = totals?.[r.key] ?? null;
            const ratio = total ? Math.min(1, solved[r.key] / total) : 0;
            return (
              <li key={r.key}>
                <div className="bar-head">
                  <span>{r.label}</span>
                  <span className="muted">{num(solved[r.key])}{total ? ` / ${num(total)}` : ''}</span>
                </div>
                <div className="bar" role="progressbar" aria-label={`${r.label} solved`} aria-valuemin={0} aria-valuemax={total ?? undefined} aria-valuenow={solved[r.key]}>
                  <div className="bar-fill" style={{ width: `${ratio * 100}%`, background: r.color }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
