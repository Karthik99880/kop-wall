import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { forwardFd } from './fd.js';
import { fetchNews } from './news.js';

let calls: string[] = [];
let status = 200;
globalThis.fetch = async input => {
  calls.push(String(input));
  return new Response('<item><title>T</title><link>https://a.test/1</link><pubDate>2026-01-01</pubDate></item>', { status });
};
const get = (path: string, query = '') => forwardFd(path, new URLSearchParams(query), 'k');
const last = new Date().getFullYear() - 1;

beforeEach(() => { calls = []; status = 200; });

test('changing the query does not cause more upstream calls', async () => {
  await Promise.all(Array.from({ length: 50 }, (_, i) => get('competitions/PL/scorers', `limit=${i}&status=S${i}&season=${i}`)));
  assert.deepEqual(calls, ['https://api.football-data.org/v4/competitions/PL/scorers?limit=50']);
});

test('only recent seasons go upstream', async () => {
  assert.equal((await get('teams/64/matches', 'season=1999')).status, 400);
  assert.equal(calls.length, 0);
  assert.equal((await get('teams/64/matches', `season=${last}`)).status, 200);
  assert.equal((await get('teams/64/matches', `season=${last - 1}`)).status, 200);
  await get('teams/64/matches');
  assert.equal(calls.length, 3);
});

test('unknown paths are refused', async () => {
  assert.equal((await get('teams/65')).status, 404);
  assert.equal(calls.length, 0);
});

test('failures are remembered for a minute, then retried', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  status = 429;
  assert.equal((await get('teams/64')).status, 429);
  await get('teams/64');
  assert.equal(calls.length, 1);
  status = 200;
  t.mock.timers.tick(60_001);
  assert.equal((await get('teams/64')).status, 200);
  assert.equal(calls.length, 2);
});

test('news fetches each feed once for many visitors', async () => {
  const all = await Promise.all(Array.from({ length: 20 }, () => fetchNews()));
  assert.equal(calls.length, 2);
  assert.equal(all[0].length, 1);
});
