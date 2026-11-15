import MonoLabel from '@/components/ui/MonoLabel';
import type { Match, Result } from '@/lib/football';
import { fmtDay } from '@/lib/format';
import type { Picks } from '@/lib/runin';

const OPTIONS: Result[] = ['W', 'D', 'L'];

interface Props { fixtures: Match[]; picks: Picks; onPick: (id: number, r: Result | null) => void }

export default function FixturePicks({ fixtures, picks, onPick }: Props) {
  return (
    <div>
      {fixtures.map(m => (
        <div key={m.id} className="ri" role="group" aria-label={`${m.opponent}, ${m.home ? 'home' : 'away'}`}>
          <MonoLabel>{m.matchday ? `MW${m.matchday}` : ''}</MonoLabel>
          <MonoLabel>{m.home ? 'H' : 'A'}</MonoLabel>
          <span><b>{m.opponent}</b> <MonoLabel>{fmtDay(m.utcDate)}</MonoLabel></span>
          <div className="tog">
            {OPTIONS.map(r => (
              <button
                key={r} type="button" className={r} aria-pressed={picks[m.id] === r}
                onClick={() => onPick(m.id, picks[m.id] === r ? null : r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
