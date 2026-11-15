import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import Async from '@/components/ui/Async';
import MonoLabel from '@/components/ui/MonoLabel';
import Skeleton from '@/components/ui/Skeleton';
import Footer from '@/components/Footer';
import FixturePicks from '@/components/runin/FixturePicks';
import Projection from '@/components/runin/Projection';
import type { Match, Result } from '@/lib/football';
import { useMatches } from '@/lib/queries';
import { pruneRunInPicks, remainingPL, winAll, type Picks } from '@/lib/runin';
import { RUN_IN_NAME } from '@/lib/site';
import { readStore, writeStore } from '@/lib/storage';

const KEY = 'kopend.runin';

function load(fixtures: Match[]): Picks {
  try { return pruneRunInPicks(JSON.parse(readStore(KEY) ?? '{}'), fixtures); } catch { return {}; }
}

function Body({ fixtures }: { fixtures: Match[] }) {
  const [picks, setPicks] = useState<Picks>(() => load(fixtures));
  useEffect(() => { writeStore(KEY, JSON.stringify(picks)); }, [picks]);

  const onPick = (id: number, r: Result | null) =>
    setPicks(p => {
      const { [id]: _drop, ...rest } = p;
      return r ? { ...rest, [id]: r } : rest;
    });

  return (
    <div className="runin">
      <div>
        <div className="sub-h runin-head">
          <MonoLabel>Remaining Premier League fixtures</MonoLabel>
          <span className="runin-actions">
            <button type="button" onClick={() => setPicks(winAll(fixtures))}>All wins</button>
            <button type="button" onClick={() => setPicks({})}>Clear</button>
          </span>
        </div>
        <FixturePicks fixtures={fixtures} picks={picks} onPick={onPick} />
      </div>
      <aside className="rail"><Projection picks={picks} /></aside>
    </div>
  );
}

export default function RunIn() {
  const q = useMatches();
  return (
    <>
      <div className="wrap sec">
        <div className="head">
          <MonoLabel><Link href="/">&larr; {`Dashboard`}</Link></MonoLabel>
        </div>
        <div className="head">
          <h2>{RUN_IN_NAME}</h2>
          <MonoLabel>Pick results, see where the table lands</MonoLabel>
        </div>
        <Async
          q={q} empty="The season is over."
          isEmpty={d => !remainingPL(d).length}
          skeleton={[0, 1, 2, 3, 4].map(i => <Skeleton key={i} style={{ height: 44, marginBottom: 12 }} />)}
        >
          {d => <Body fixtures={remainingPL(d)} />}
        </Async>
      </div>
      <Footer />
    </>
  );
}
