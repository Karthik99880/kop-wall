import Section from '@/components/ui/Section';
import Async from '@/components/ui/Async';
import MonoLabel from '@/components/ui/MonoLabel';
import Skeleton from '@/components/ui/Skeleton';
import { nextUpcoming, type Match } from '@/lib/football';
import { fmtLongDay, fmtTime } from '@/lib/format';
import { useMatches } from '@/lib/queries';
import { useNow } from '@/lib/useNow';

const META = ['Date', 'Kick-off', 'Venue'];
const UNITS = ['Days', 'Hours', 'Min'];

const SKELETON = (
  <div className="match">
    <div>
      <MonoLabel>Competition</MonoLabel>
      <Skeleton className="opp-sk" />
      <div className="meta">{META.map(m => <div key={m}><MonoLabel>{m}</MonoLabel><Skeleton /></div>)}</div>
    </div>
    <div>
      <MonoLabel style={{ display: 'block', marginBottom: 12 }}>Kick-off in</MonoLabel>
      <div className="count" style={{ ['--n' as string]: 3 }}>{UNITS.map(u => <div key={u}><Skeleton /><MonoLabel>{u}</MonoLabel></div>)}</div>
    </div>
  </div>
);

const pad = (n: number) => String(n).padStart(2, '0');

function Body({ m }: { m: Match }) {
  const now = useNow();
  const diff = Math.max(0, new Date(m.utcDate).getTime() - now);
  const parts = [Math.floor(diff / 864e5), Math.floor(diff / 36e5) % 24, Math.floor(diff / 6e4) % 60];
  const venue = [m.home ? 'Home' : 'Away', m.venue].filter(Boolean).join(', ');
  const values = [fmtLongDay(m.utcDate), fmtTime(m.utcDate), venue];
  return (
    <div className="match">
      <div>
        <MonoLabel>{m.competition}{m.code === 'PL' && m.matchday ? `, Matchweek ${m.matchday}` : ''}</MonoLabel>
        <h3>{m.opponent}</h3>
        <div className="meta">{META.map((l, i) => <div key={l}><MonoLabel>{l}</MonoLabel><b>{values[i]}</b></div>)}</div>
      </div>
      <div>
        <MonoLabel style={{ display: 'block', marginBottom: 12 }}>Kick-off in</MonoLabel>
        <div className="count" role="timer" aria-label={`${parts[0]} days ${parts[1]} hours ${parts[2]} minutes`} style={{ ['--n' as string]: 3 }}>
          {UNITS.map((u, i) => <div key={u}><b>{pad(parts[i])}</b><MonoLabel>{u}</MonoLabel></div>)}
        </div>
      </div>
    </div>
  );
}

export default function NextMatch() {
  const q = useMatches();
  return (
    <Section id="next" n="01" title="Next match" tone="band">
      <Async q={q} skeleton={SKELETON} empty="No upcoming fixtures." isEmpty={d => !nextUpcoming(d, 1).length}>
        {d => <Body m={nextUpcoming(d, 1)[0]} />}
      </Async>
    </Section>
  );
}
