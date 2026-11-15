import type { NewsItem } from './news.js';

interface RawArticle { title?: string; url?: string; publishedAt?: string; source?: { name?: string } }

export async function fetchNewsApi(key: string): Promise<NewsItem[]> {
  const q = new URLSearchParams({ q: '"Liverpool FC"', language: 'en', sortBy: 'publishedAt', pageSize: '30' });
  const res = await fetch(`https://newsapi.org/v2/everything?${q}`, {
    headers: { 'X-Api-Key': key },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(String(res.status));
  const json = (await res.json()) as { articles?: RawArticle[] };
  const items: NewsItem[] = [];
  for (const a of json.articles ?? []) {
    const date = new Date(a.publishedAt ?? '');
    if (!a.title || a.title === '[Removed]' || !a.url?.startsWith('https://') || isNaN(date.getTime())) continue;
    items.push({ title: a.title, link: a.url, pubDate: date.toISOString(), source: a.source?.name || 'NewsAPI' });
  }
  return items;
}

export function mergeNews(a: NewsItem[], b: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();
  return [...a, ...b]
    .filter(i => !seen.has(i.link) && !!seen.add(i.link))
    .sort((x, y) => y.pubDate.localeCompare(x.pubDate));
}
