import { memo } from './memo.js';

export interface NewsItem { title: string; link: string; pubDate: string; source: string }

const FEEDS = [
  { source: 'BBC Liverpool', url: 'https://feeds.bbci.co.uk/sport/football/teams/liverpool/rss.xml' },
  { source: 'BBC Football', url: 'https://feeds.bbci.co.uk/sport/football/rss.xml' },
];

const decode = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, '&');

function tag(xml: string, name: string): string {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim()) : '';
}

export function parseFeed(xml: string, source: string): NewsItem[] {
  const items: NewsItem[] = [];
  for (const [block] of xml.matchAll(/<item>[\s\S]*?<\/item>/g)) {
    const link = tag(block, 'link').split('?')[0];
    const title = tag(block, 'title');
    const date = new Date(tag(block, 'pubDate'));
    if (!title || !link.startsWith('https://') || isNaN(date.getTime())) continue;
    items.push({ title, link, pubDate: date.toISOString(), source });
  }
  return items;
}

async function loadNews(): Promise<NewsItem[]> {
  const results = await Promise.allSettled(
    FEEDS.map(async f => {
      const res = await fetch(f.url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(String(res.status));
      return parseFeed(await res.text(), f.source);
    }),
  );
  const ok = results.filter((r): r is PromiseFulfilledResult<NewsItem[]> => r.status === 'fulfilled');
  if (!ok.length) throw new Error('feeds unavailable');
  const seen = new Set<string>();
  return ok.flatMap(r => r.value)
    .filter(i => !seen.has(i.link) && !!seen.add(i.link))
    .sort((a, b) => b.pubDate.localeCompare(a.pubDate));
}

export const fetchNews = () => memo('news', loadNews);
