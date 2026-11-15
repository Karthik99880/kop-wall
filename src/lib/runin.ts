import type { Match, Result, StandingRow } from './football.ts';

export type Picks = Record<number, Result>;

const POINTS: Record<Result, number> = { W: 3, D: 1, L: 0 };

export const remainingPL = (ms: Match[], now = Date.now()) =>
  ms.filter(m => m.code === 'PL' && m.upcoming && Date.parse(m.utcDate) > now);

export const pruneRunInPicks = (picks: Picks, fixtures: Match[]): Picks => {
  const ids = new Set(fixtures.map(m => m.id));
  return Object.fromEntries(Object.entries(picks).filter(([id]) => ids.has(Number(id)))) as Picks;
};

export const winAll = (fixtures: Match[]): Picks => Object.fromEntries(fixtures.map(m => [m.id, 'W'])) as Picks;

export const pickedPoints = (picks: Picks) => Object.values(picks).reduce((s, r) => s + POINTS[r], 0);

export interface Projection {
  points: number;
  position: number;
  table: StandingRow[];
  above?: StandingRow;
  needed: number;
}

export function project(rows: StandingRow[], picks: Picks): Projection | null {
  const me = rows.find(r => r.isLiverpool);
  if (!me) return null;
  const points = me.points + pickedPoints(picks);
  const table = rows
    .map(r => (r.isLiverpool ? { ...r, points } : r))
    .sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference)
    .map((r, i) => ({ ...r, position: i + 1 }));
  const position = table.findIndex(r => r.isLiverpool) + 1;
  const above = position > 1 ? table[position - 2] : undefined;
  return { points, position, table, above, needed: above ? above.points + 1 - points : 0 };
}

export function slice(table: StandingRow[], position: number, size = 7): StandingRow[] {
  const start = Math.min(Math.max(0, position - 1 - Math.floor(size / 2)), Math.max(0, table.length - size));
  return table.slice(start, start + size);
}
