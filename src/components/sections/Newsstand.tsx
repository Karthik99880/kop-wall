import { useState } from 'react';
import Section from '@/components/ui/Section';
import Async from '@/components/ui/Async';
import Skeleton from '@/components/ui/Skeleton';
import Tabs from '@/components/sections/Tabs';
import { useNews } from '@/lib/queries';
import { isRumour, type NewsItem } from '@/lib/football';

const TABS = [{ id: 'all', label: 'All' }, { id: 'lfc', label: 'Liverpool' }, { id: 'transfers', label: 'Transfers' }];
const FILTERS: Record<string, (n: NewsItem) => boolean> = {
  all: () => true,
  lfc: n => /liverpool/i.test(n.source) || /liverpool/i.test(n.title),
  transfers: isRumour,
};

function ago(iso: string): string {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (Number.isNaN(m)) return '';
  return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
}

const Link = ({ n, cls }: { n: NewsItem; cls?: string }) => (
  <a className={cls} href={n.link} target="_blank" rel="noopener noreferrer">
    <span className="meta">{n.source} / {ago(n.pubDate)}</span>
    <span className="hl">{n.title}</span>
  </a>
);

export default function Newsstand() {
  const q = useNews();
  const [tab, setTab] = useState('lfc');
  const mins = q.dataUpdatedAt ? Math.max(0, Math.round((Date.now() - q.dataUpdatedAt) / 60_000)) : null;
  return (
    <Section id="newsstand" n="08" title="Newsstand" note={mins === null ? undefined : `Updated ${mins} min ago`} tone="paper2">
      <Tabs items={TABS} value={tab} onChange={setTab} label="Filter news" />
      <Async
        q={q} empty="No stories yet." isEmpty={d => d.length === 0}
        skeleton={<div className="news"><Skeleton /><Skeleton /></div>}
      >
        {all => {
          const items = all.filter(FILTERS[tab]);
          if (!items.length) return <p className="state">Nothing in this filter right now.</p>;
          return (
            <div className="news">
              <Link n={items[0]} cls="lead" />
              <ul>{items.slice(1, 9).map(n => <li key={n.link}><Link n={n} /></li>)}</ul>
            </div>
          );
        }}
      </Async>
    </Section>
  );
}
