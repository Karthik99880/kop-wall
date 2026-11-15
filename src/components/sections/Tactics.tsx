import { useRef, useState } from 'react';
import Section from '@/components/ui/Section';
import Async from '@/components/ui/Async';
import Skeleton from '@/components/ui/Skeleton';
import Tabs from '@/components/sections/Tabs';
import Pitch from '@/components/sections/Pitch';
import { useSquad } from '@/lib/queries';
import { readStore, writeStore } from '@/lib/storage';
import { FORMATION_KEYS, pickXI, swapIn } from '@/lib/tactics';
import type { Player } from '@/lib/football';

const KEY = 'kopend.tactics';
const ITEMS = FORMATION_KEYS.map(id => ({ id, label: id }));

function load(): { formation: string; ids: number[] } {
  try {
    const s = JSON.parse(readStore(KEY) ?? '{}');
    return { formation: FORMATION_KEYS.includes(s.formation) ? s.formation : FORMATION_KEYS[0], ids: Array.isArray(s.ids) ? s.ids : [] };
  } catch { return { formation: FORMATION_KEYS[0], ids: [] }; }
}

function Board({ players }: { players: Player[] }) {
  const init = load();
  const [formation, setFormation] = useState(init.formation);
  const [xi, setXi] = useState(() => pickXI(players, init.formation, init.ids));
  const [open, setOpen] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  const commit = (f: string, next: typeof xi) => {
    setFormation(f); setXi(next);
    writeStore(KEY, JSON.stringify({ formation: f, ids: next.flatMap(p => (p ? [p.id] : [])) }));
  };
  const close = () => {
    const slot = open;
    setOpen(null);
    requestAnimationFrame(() => svg.current?.querySelector<SVGGElement>(`[data-slot="${slot}"]`)?.focus());
  };
  const cur = open === null ? null : xi[open];
  const options = cur ? players.filter(p => p.group === cur.group && p.id !== cur.id) : [];

  return (
    <>
      <div className="tactic-bar">
        <Tabs items={ITEMS} value={formation} onChange={f => commit(f, pickXI(players, f, xi.flatMap(p => (p ? [p.id] : []))))} label="Formation" />
        <button type="button" className="reset" onClick={() => { setOpen(null); commit(formation, pickXI(players, formation)); }}>Reset</button>
      </div>
      <Pitch svgRef={svg} formation={formation} xi={xi} onPick={setOpen} />
      {cur && (
        <div className="swap" role="dialog" aria-label={`Replace ${cur.name}`} onKeyDown={e => e.key === 'Escape' && close()}>
          <p className="meta">Replace {cur.surname}</p>
          {options.length === 0 && <p className="meta">No other players in this position.</p>}
          <ul>
            {options.map((p, i) => (
              <li key={p.id}>
                <button type="button" autoFocus={i === 0} onClick={() => { commit(formation, swapIn(xi, open as number, p)); close(); }}>{p.name}</button>
              </li>
            ))}
          </ul>
          <button type="button" className="reset" autoFocus={options.length === 0} onClick={close}>Cancel</button>
        </div>
      )}
    </>
  );
}

export default function Tactics() {
  const q = useSquad();
  return (
    <Section id="tactics" n="07" title="Tactics board" note="Click a player to swap" tone="band">
      <Async q={q} empty="The squad is not available yet." isEmpty={d => d.players.length === 0} skeleton={<Skeleton />}>
        {({ players }) => <Board players={players} />}
      </Async>
    </Section>
  );
}
