import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Section from '@/components/ui/Section';
import Async from '@/components/ui/Async';
import Skeleton from '@/components/ui/Skeleton';
import Tabs from '@/components/sections/Tabs';
import { useScorers, useSquad } from '@/lib/queries';
import type { Group } from '@/lib/football';
import { SPRING_SOFT } from '@/lib/motion';

const TABS = [
  { id: 'ALL', label: 'All' }, { id: 'GK', label: 'Goalkeepers' }, { id: 'DEF', label: 'Defenders' },
  { id: 'MID', label: 'Midfielders' }, { id: 'FWD', label: 'Forwards' },
];
const LABEL: Record<Group, string> = { GK: 'Goalkeeper', DEF: 'Defender', MID: 'Midfielder', FWD: 'Forward' };

export default function Squad() {
  const q = useSquad();
  const goals = new Map((useScorers().data ?? []).map(s => [s.name, s.goals]));
  const [tab, setTab] = useState('ALL');
  return (
    <Section id="squad" n="06" title="Squad" note={q.data?.coach ? `Head coach ${q.data.coach}` : undefined}>
      <Tabs items={TABS} value={tab} onChange={setTab} label="Filter squad by position" />
      <Async
        q={q} empty="The squad is not available yet."
        isEmpty={d => d.players.length === 0}
        skeleton={<ul className="squad">{Array.from({ length: 8 }, (_, i) => <li key={i} className="tile"><Skeleton /></li>)}</ul>}
      >
        {({ players }) => (
          <ul className="squad">
            <AnimatePresence mode="popLayout" initial={false}>
              {players.filter(p => tab === 'ALL' || p.group === tab).map(p => (
                <motion.li
                  key={p.id} layout className="tile" transition={SPRING_SOFT}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                >
                  <small>{p.first}</small>
                  <strong>{p.surname}</strong>
                  <span className="meta">{p.group ? LABEL[p.group] : 'Unassigned'}</span>
                  <span className="meta">{p.nationality}{p.age ? ` / ${p.age}` : ''}</span>
                  {goals.has(p.name) && <span className="goals">{goals.get(p.name)} goals</span>}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </Async>
    </Section>
  );
}
