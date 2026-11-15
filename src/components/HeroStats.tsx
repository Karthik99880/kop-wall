import type { ReactNode } from 'react';
import Async from '@/components/ui/Async';
import MonoLabel from '@/components/ui/MonoLabel';
import Skeleton from '@/components/ui/Skeleton';
import AnimatedNumber from '@/components/motion/AnimatedNumber';
import { lastFinished, ordinal, resultOf } from '@/lib/football';
import { useMatches, useStandings } from '@/lib/queries';

const BLOCK = <Skeleton className="sk-v" />;
const PIPS = <div className="pips">{[0, 1, 2, 3, 4].map(i => <Skeleton key={i} className="pip" />)}</div>;
const noRow = (rows: { isLiverpool: boolean }[]) => !rows.some(r => r.isLiverpool);

export default function HeroStats() {
  const st = useStandings();
  const ms = useMatches();
  type Row = NonNullable<typeof st.data>[number];
  const cell = (label: string, f: (r: Row) => ReactNode) => (
    <div className="stat">
      <MonoLabel>{label}</MonoLabel>
      <Async q={st} skeleton={BLOCK} empty="No table yet." isEmpty={noRow}>{rows => f(rows.find(r => r.isLiverpool)!)}</Async>
    </div>
  );
  return (
    <div className="stats">
      {cell('League position', r => <b><AnimatedNumber value={r.position} /><small>{ordinal(r.position)}</small></b>)}
      {cell('Points', r => <b><AnimatedNumber value={r.points} /></b>)}
      {cell('Goal difference', r => <b>{r.goalDifference > 0 ? '+' : r.goalDifference < 0 ? '-' : ''}<AnimatedNumber value={Math.abs(r.goalDifference)} /></b>)}
      {cell('Played', r => <b><AnimatedNumber value={r.played} /></b>)}
      <div className="stat">
        <MonoLabel>Form, last 5</MonoLabel>
        <Async q={ms} skeleton={PIPS} empty="No results yet." isEmpty={d => !d.some(m => m.finished)}>
          {all => {
            const five = lastFinished(all).reverse();
            return (
              <div className="pips" aria-label={`Form: ${five.map(resultOf).join(', ')}`}>
                {five.map(m => { const r = resultOf(m); return <span key={m.id} className={`pip ${r}`}>{r}</span>; })}
              </div>
            );
          }}
        </Async>
      </div>
    </div>
  );
}
