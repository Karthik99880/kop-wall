import type { Group, Player } from '@/lib/football';

export interface Slot { g: Group; x: number; y: number }
const line = (g: Group, y: number, xs: number[]): Slot[] => xs.map(x => ({ g, x, y }));
const GK = line('GK', 118, [50]);
const D4 = line('DEF', 96, [15, 38, 62, 85]);

export const FORMATIONS: Record<string, Slot[]> = {
  '4-3-3': [...GK, ...D4, ...line('MID', 68, [28, 50, 72]), ...line('FWD', 34, [18, 50, 82])],
  '4-2-3-1': [...GK, ...D4, ...line('MID', 78, [36, 64]), ...line('MID', 54, [20, 50, 80]), ...line('FWD', 30, [50])],
  '4-4-2': [...GK, ...D4, ...line('MID', 68, [15, 38, 62, 85]), ...line('FWD', 34, [36, 64])],
  '3-5-2': [...GK, ...line('DEF', 96, [25, 50, 75]), ...line('MID', 68, [10, 30, 50, 70, 90]), ...line('FWD', 34, [36, 64])],
};
export const FORMATION_KEYS = Object.keys(FORMATIONS);

export function pickXI(players: Player[], formation: string, prefer: number[] = []): Array<Player | null> {
  const used = new Set<number>();
  const byId = new Map(players.map(p => [p.id, p]));
  const pref = prefer.map(id => byId.get(id)).filter((p): p is Player => !!p);
  return FORMATIONS[formation].map(({ g }) => {
    const p = pref.find(q => q.group === g && !used.has(q.id)) ?? players.find(q => q.group === g && !used.has(q.id));
    if (p) used.add(p.id);
    return p ?? null;
  });
}

export function swapIn(xi: Array<Player | null>, slot: number, incoming: Player): Array<Player | null> {
  const from = xi.findIndex(p => p?.id === incoming.id);
  const next = [...xi];
  if (from >= 0) next[from] = xi[slot];
  next[slot] = incoming;
  return next;
}
