const LONG = 's-maxage=300, stale-while-revalidate=600';
const ROUTES: Array<[RegExp, string]> = [
  [/^competitions\/PL\/standings$/, LONG],
  [/^competitions\/PL\/scorers$/, LONG],
  [/^teams\/64\/matches$/, 's-maxage=120'],
  [/^teams\/64$/, LONG],
];
const PARAMS = ['season', 'limit', 'status'];

export interface Forwarded { status: number; body: string; cache: string }

const memo = new Map<string, { value: Forwarded; until: number }>();

const fail =(status: number, error: string): Forwarded => ({ status, body: JSON.stringify({ error }), cache: 'no-store' });

export async function forwardFd(path: string, search: URLSearchParams, key: string | undefined): Promise<Forwarded> {
  const hit = ROUTES.find(([re]) => re.test(path));
  if (!hit) return fail(404, 'not found');
  if (!key) return fail(500, 'not configured');
  const q = new URLSearchParams();
  for (const p of PARAMS) {
    const v = search.get(p);
    if (v && /^[\w,-]{1,20}$/.test(v)) q.set(p, v);
  }
  const qs = q.toString();
  const id = `${path}?${qs}`;
  const cached = memo.get(id);
  if (cached && cached.until > Date.now()) return cached.value;
  try {
    const res = await fetch(`https://api.football-data.org/v4/${path}${qs ? `?${qs}` : ''}`, {
      headers: { 'X-Auth-Token': key },
      signal: AbortSignal.timeout(8000),
    });
    const value = { status: res.status, body: await res.text(), cache: res.ok ? hit[1] : 'no-store' };
    if (res.ok) memo.set(id, { value, until: Date.now() + 60_000 });
    return value;
  } catch {
    return fail(502, 'upstream unavailable');
  }
}
