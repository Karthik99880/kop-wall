import { motion } from 'motion/react';
import Async from '@/components/ui/Async';
import MonoLabel from '@/components/ui/MonoLabel';
import Skeleton from '@/components/ui/Skeleton';
import AnimatedNumber from '@/components/motion/AnimatedNumber';
import { ordinal } from '@/lib/football';
import { SPRING_SNAP } from '@/lib/motion';
import { useStandings } from '@/lib/queries';
import { project, slice, type Picks } from '@/lib/runin';

const SKELETON = (
  <>
    <Skeleton style={{ height: 56, width: 120, marginBottom: 24 }} />
    {[0, 1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} style={{ height: 14, marginBottom: 18 }} />)}
  </>
);

export default function Projection({ picks }: { picks: Picks }) {
  const q = useStandings();
  return (
    <Async q={q} skeleton={SKELETON} empty="No table yet." isEmpty={rows => !rows.some(r => r.isLiverpool)}>
      {rows => {
        const p = project(rows, picks)!;
        return (
          <>
            <div className="proj">
              <div><MonoLabel>Projected points</MonoLabel><b><AnimatedNumber value={p.points} /></b></div>
              <div><MonoLabel>Projected position</MonoLabel><b>{p.position}<small>{ordinal(p.position)}</small></b></div>
            </div>
            <p className="state" style={{ margin: '16px 0' }}>
              Other clubs keep today's points. Level points are split on today's goal difference.
            </p>
            <MonoLabel style={{ display: 'block', marginBottom: 20 }}>
              {p.above ? `${p.needed} more ${p.needed === 1 ? 'point' : 'points'} to pass ${p.above.team}` : 'Top of the table on these picks'}
            </MonoLabel>
            <div className="table-wrap mini">
              <table>
                <tbody>
                  {slice(p.table, p.position).map(r => (
                    <motion.tr key={r.team} layout transition={SPRING_SNAP} className={r.isLiverpool ? 'me' : undefined}>
                      <td className="l">{r.position}</td>
                      <td className="l club">{r.team}</td>
                      <td>{r.points}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        );
      }}
    </Async>
  );
}
