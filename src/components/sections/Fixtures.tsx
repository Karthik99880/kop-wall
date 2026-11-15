import type { ReactNode } from 'react';
import Section from '@/components/ui/Section';
import Async from '@/components/ui/Async';
import MonoLabel from '@/components/ui/MonoLabel';
import Skeleton from '@/components/ui/Skeleton';
import { lastFinished, nextUpcoming, resultOf, type Match } from '@/lib/football';
import { fmtDay, fmtTime } from '@/lib/format';
import { useMatches } from '@/lib/queries';

const ROWS = [0, 1, 2, 3, 4].map(i => (
  <div key={i} className="fx"><Skeleton /><Skeleton style={{ width: '60%' }} /><Skeleton style={{ width: 48 }} /></div>
));

function Row({ m, right }: { m: Match; right: ReactNode }) {
  return (
    <div className="fx" data-row>
      <span className="d">{fmtDay(m.utcDate)}</span>
      <span>{m.opponent} <span className="c">{m.code}</span></span>
      <span className="r">{right}</span>
    </div>
  );
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return <div><MonoLabel className="sub-h" style={{ display: 'block' }}>{title}</MonoLabel>{children}</div>;
}

export default function Fixtures() {
  const q = useMatches();
  return (
    <Section id="fixtures" n="04" title="Fixtures">
      <div className="cols">
        <Column title="Results">
          <Async q={q} skeleton={ROWS} empty="No results yet." isEmpty={d => !d.some(m => m.finished)}>
            {all => lastFinished(all).map(m => {
              const r = resultOf(m);
              return <Row key={m.id} m={m} right={<><b>{m.gf}-{m.ga}</b>{r === 'W' && <i>W</i>}</>} />;
            })}
          </Async>
        </Column>
        <Column title="Upcoming">
          <Async q={q} skeleton={ROWS} empty="No upcoming fixtures." isEmpty={d => !nextUpcoming(d).length}>
            {all => nextUpcoming(all).map(m => <Row key={m.id} m={m} right={`${fmtTime(m.utcDate)} ${m.home ? 'H' : 'A'}`} />)}
          </Async>
        </Column>
      </div>
    </Section>
  );
}
