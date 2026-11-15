import { fetchNews } from '../server/news.js';

export async function GET(): Promise<Response> {
  try {
    return Response.json(await fetchNews(), { headers: { 'Cache-Control': 's-maxage=600' } });
  } catch {
    return Response.json({ error: 'upstream unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
