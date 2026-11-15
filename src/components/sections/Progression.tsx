import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import Section from '@/components/ui/Section';
import Async from '@/components/ui/Async';
import MonoLabel from '@/components/ui/MonoLabel';
import Skeleton from '@/components/ui/Skeleton';
import { cumulativePoints } from '@/lib/football';
import { useLastSeasonMatches, useMatches } from '@/lib/queries';

const tick = { fontFamily: 'var(--mono)', fontSize: 11, fill: 'var(--ink-3)' };

export default function Progression() {
  const q = useMatches();
  const prev = useLastSeasonMatches();
  return (
    <Section id="progress" n="05" title="Progression" note="Cumulative points by matchweek" tone="paper2">
      <Async
        q={q} empty="No league results yet." isEmpty={d => !cumulativePoints(d).length}
        skeleton={<div className="chart"><Skeleton /></div>}
      >
        {all => {
          const now = cumulativePoints(all);
          const last = new Map((prev.data ? cumulativePoints(prev.data) : []).map(p => [p.mw, p.pts]));
          const data = now.map(p => ({ mw: p.mw, pts: p.pts, last: last.get(p.mw) }));
          const showLast = data.some(d => d.last !== undefined);
          const end = data[data.length - 1];
          return (
            <>
              <MonoLabel className="legend" style={{ display: 'flex' }}>
                <span><i />This season</span>
                {showLast && <span><i className="old" />Last season</span>}
              </MonoLabel>
              <div className="chart" role="img" aria-label={`Line chart of cumulative points. This season reaches ${end.pts} points at matchweek ${end.mw}.`}>
                <div style={{ minWidth: 520 }}>
                  <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={data} margin={{ top: 16, right: 24, left: 0, bottom: 4 }}>
                      <CartesianGrid stroke="var(--rule)" vertical={false} />
                      <XAxis dataKey="mw" tickFormatter={v => `MW${v}`} tick={tick} stroke="var(--rule)" tickLine={false} />
                      <YAxis tick={tick} width={36} axisLine={false} tickLine={false} />
                      {showLast && <Line dataKey="last" stroke="var(--ink-3)" strokeWidth={1.25} strokeDasharray="5 4" dot={false} isAnimationActive={false} />}
                      <Line dataKey="pts" stroke="var(--accent)" strokeWidth={3} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          );
        }}
      </Async>
    </Section>
  );
}
