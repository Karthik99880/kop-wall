import Section from '@/components/ui/Section';
import Async from '@/components/ui/Async';
import Skeleton from '@/components/ui/Skeleton';
import { useNews } from '@/lib/queries';
import { isRumour, type NewsItem } from '@/lib/football';

function ago(iso: string): string {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
}

const Item = ({ n, cls }: { n: NewsItem; cls?: string }) => (
  <a className={cls} href={n.link} target="_blank" rel="noopener noreferrer">
    <span className="meta">{n.source} / {ago(n.pubDate)}</span>
    <span className="hl">{n.title}</span>
  </a>
);

export default function Transfers() {
  const q = useNews();
  const mins = q.dataUpdatedAt ? Math.max(0, Math.round((Date.now() - q.dataUpdatedAt) / 60_000)) : null;
  return (
    <Section id="transfers" n="09" title="Transfers" note={mins === null ? 'Rumours' : `Rumours, updated ${mins} min ago`} tone="band">
      <Async
        q={q} empty="No transfer stories right now." isEmpty={d => !d.some(isRumour)}
        skeleton={<div className="news"><Skeleton /><Skeleton /></div>}
      >
        {all => {
          const items = all.filter(isRumour);
          return (
            <div className="news">
              <Item n={items[0]} cls="lead" />
              <ul>{items.slice(1, 9).map(n => <li key={n.link}><Item n={n} /></li>)}</ul>
            </div>
          );
        }}
      </Async>
    </Section>
  );
}
