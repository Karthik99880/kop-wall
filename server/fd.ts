import { memo } from './memo.js';

const LONG = 's-maxage=300, stale-while-revalidate=600';
const ROUTES = new Map([
  ['competitions/PL/standings', ''],
  ['competitions/PL/scorers', '?limit=50'],
  ['teams/64/matches', ''],
  ['teams/64', ''],
]);

export interface Forwarded { status: number; body: string; cache: string }

const fail = (status: number, error: string): Forwarded => ({ status, body: JSON.stringify({ error }), cache: 'no-store' });

async function load(target: string, key: string): Promise<Forwarded> {
  try {
    const res = await fetch(`https://api.football-data.org/v4/${target}`, {
      headers: { 'X-Auth-Token': key },
      signal: AbortSignal.timeout(8000),
    });
    return { status: res.status, body: await res.text(), cache: res.ok ? LONG : 'no-store' };
  } catch {
    return fail(502, 'upstream unavailable');
  }
}

export async function forwardFd(path: string, search: URLSearchParams, key: string | undefined): Promise<Forwarded> {
  let query = ROUTES.get(path);
  if (query === undefined) return fail(404, 'not found');
  if (!key) return fail(500, 'not configured');
  const season = search.get('season');
  if (season && path === 'teams/64/matches') {
    const year = new Date().getFullYear();
    if (season !== String(year - 1) && season !== String(year - 2)) return fail(400, 'unsupported season');
    query = `?season=${season}`;
  }
  const target = path + query;
  return memo(target, () => load(target, key));
}
