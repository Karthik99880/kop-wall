import Section from '@/components/ui/Section';
import Async from '@/components/ui/Async';
import MonoLabel from '@/components/ui/MonoLabel';
import Skeleton from '@/components/ui/Skeleton';
import { lastFinished, resultOf } from '@/lib/football';
import { fmtDay } from '@/lib/format';
import { useMatches, useScorers } from '@/lib/queries';

const SCORES = (
  <div className="scores">
    {[0, 1, 2, 3, 4].map(i => (
      <div key={i} className="score">
        <Skeleton className="res" /><Skeleton className="line" /><Skeleton className="opp" /><MonoLabel>Venue, date</MonoLabel>
      </div>
    ))}
  </div>
);

const SCORERS = [0, 1, 2, 3, 4].map(i => (
  <div key={i} className="fx"><Skeleton /><Skeleton style={{ width: '60%' }} /><Skeleton style={{ width: 32 }} /></div>
));

export default function Form() {
  const ms = useMatches();
  const sc = useScorers();
  return (
    <Section id="form" n="02" title="Form" note="Last five, newest right">
      <Async q={ms} skeleton={SCORES} empty="No results yet." isEmpty={d => !d.some(m => m.finished)}>
        {all => (
          <div className="scores">
            {lastFinished(all).reverse().map(m => {
              const r = resultOf(m);
              return (
                <div key={m.id} className={`score ${r}`} data-row>
                  <span className="res">{r}</span>
                  <div className="line">{m.gf}-{m.ga}</div>
                  <div><span className="opp">{m.opponent}</span><br /><MonoLabel>{m.home ? 'Home' : 'Away'}, {fmtDay(m.utcDate)}</MonoLabel></div>
                </div>
              );
            })}
          </div>
        )}
      </Async>
      <div style={{ marginTop: 48, maxWidth: 560 }}>
        <MonoLabel className="sub-h" style={{ display: 'block' }}>Top scorers</MonoLabel>
        <Async q={sc} skeleton={SCORERS} empty="No scorers yet.">
          {list => list.map(s => (
            <div key={s.name} className="fx" data-row style={{ gridTemplateColumns: 'minmax(0, 1fr) auto auto' }}>
              <span>{s.name}</span>
              <MonoLabel>{s.isLiverpool ? 'LFC' : s.team}</MonoLabel>
              <span className="r"><b>{s.goals}</b></span>
            </div>
          ))}
        </Async>
      </div>
    </Section>
  );
}
