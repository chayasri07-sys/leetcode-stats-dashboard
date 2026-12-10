import { useMemo, useRef, useState } from 'react';
import type { LeetCodeStats } from '../../shared/types';
import { buildHeatmap } from '../../shared/heatmap';
import { days, longDate, num } from '../lib/format';

const CELL = 12;
const GAP = 3;
const LEFT = 32;
const TOP = 22;
const WEEKDAYS: [number, string][] = [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']];

interface Tip { x: number; y: number; text: string }

export default function Heatmap({ stats }: { stats: LeetCodeStats }) {
  const map = useMemo(() => buildHeatmap(stats.calendar, new Date(stats.fetchedAt)), [stats]);
  const wrap = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  const width = LEFT + map.weeks.length * (CELL + GAP);
  const height = TOP + 7 * (CELL + GAP);

  const show = (e: React.MouseEvent<SVGRectElement> | React.FocusEvent<SVGRectElement>, text: string) => {
    const box = wrap.current?.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    if (!box) return;
    setTip({ x: r.left - box.left + r.width / 2 + (wrap.current?.scrollLeft ?? 0), y: r.top - box.top, text });
  };

  return (
    <section className="panel" aria-labelledby="heat-title">
      <div className="heat-head">
        <div>
          <h2 id="heat-title">Submission activity</h2>
          <p className="muted">{num(map.total)} submissions in the last 12 months</p>
        </div>
        <ul className="streaks">
          <li><span>{days(stats.currentStreak)}</span>Current streak</li>
          <li><span>{days(stats.maxStreak)}</span>Longest streak</li>
          <li><span>{num(stats.activeDays)}</span>Active days</li>
        </ul>
      </div>

      {map.total === 0 ? (
        <p className="empty">No submissions in the last 12 months. Solve a problem and refresh to see the first square turn green.</p>
      ) : (
        <>
          <div className="heat-scroll" ref={wrap} onMouseLeave={() => setTip(null)}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
              aria-label={`Heatmap: ${map.total} submissions on ${stats.activeDays ?? 0} active days over the last 12 months`}>
              {map.months.map((m) => (
                <text key={m.index + m.label} x={LEFT + m.index * (CELL + GAP)} y={12} className="heat-label">{m.label}</text>
              ))}
              {WEEKDAYS.map(([d, label]) => (
                <text key={label} x={0} y={TOP + d * (CELL + GAP) + CELL - 2} className="heat-label">{label}</text>
              ))}
              {map.weeks.map((week, wi) =>
                week.map((c, di) => {
                  if (!c) return null;
                  const text = `${c.count} submission${c.count === 1 ? '' : 's'} · ${longDate(c.date)}`;
                  return (
                    <rect
                      key={c.date} x={LEFT + wi * (CELL + GAP)} y={TOP + di * (CELL + GAP)} width={CELL} height={CELL} rx={2.5}
                      className={`cell l${c.level}`} onMouseEnter={(e) => show(e, text)} onMouseLeave={() => setTip(null)}
                    ><title>{text}</title></rect>
                  );
                }),
              )}
            </svg>
            {tip && <div className="tooltip" style={{ left: tip.x, top: tip.y }} role="tooltip">{tip.text}</div>}
          </div>

          <div className="legend" aria-hidden="true">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`swatch l${l}`} />)}
            <span>More</span>
          </div>
        </>
      )}
    </section>
  );
}
