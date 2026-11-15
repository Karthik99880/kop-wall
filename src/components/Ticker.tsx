import Async from '@/components/ui/Async';
import Skeleton from '@/components/ui/Skeleton';
import { useNews } from '@/lib/queries';

export default function Ticker() {
  const q = useNews();
  return (
    <div className="ticker">
      <div className="wrap">
        <span className="tag">Latest</span>
        <div className="lane">
          <Async
            q={q} empty="No headlines right now."
            skeleton={<Skeleton style={{ height: 12, width: 260 }} />}
            isEmpty={d => !d.some(n => n.source === 'BBC Liverpool')}
          >
            {items => {
              const list = items.filter(n => n.source === 'BBC Liverpool').slice(0, 8);
              return (
                <div className="track">
                  {[0, 1].map(k => (
                    <div key={k} className="set" aria-hidden={k === 1 || undefined}>
                      {list.map(n => (
                        <a key={n.link} href={n.link} target="_blank" rel="noopener noreferrer" tabIndex={k === 1 ? -1 : undefined}>{n.title}</a>
                      ))}
                    </div>
                  ))}
                </div>
              );
            }}
          </Async>
        </div>
      </div>
    </div>
  );
}
