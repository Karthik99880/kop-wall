export const LFC_ID = 64;

export interface StandingRow {
  position: number; team: string; played: number; won: number; drawn: number; lost: number;
  goalsFor: number; goalsAgainst: number; goalDifference: number; points: number; isLiverpool: boolean;
}
export interface Match {
  id: number; utcDate: string; finished: boolean; upcoming: boolean; competition: string; code: string;
  matchday: number | null; home: boolean; opponent: string; venue?: string; gf: number | null; ga: number | null;
}
export interface Scorer { name: string; team: string; goals: number; isLiverpool: boolean }
export interface NewsItem { title: string; link: string; pubDate: string; source: string }
export type Result = 'W' | 'D' | 'L';

interface FdTeam { id: number; name: string; shortName?: string }
interface RawStandings {
  standings?: Array<{ type: string; table: Array<{
    position: number; team: FdTeam; playedGames: number; won: number; draw: number; lost: number;
    goalsFor: number; goalsAgainst: number; goalDifference: number; points: number;
  }> }>;
}
export interface RawMatches {
  matches?: Array<{
    id: number; utcDate: string; status: string; matchday?: number; venue?: string;
    competition?: { name?: string; code?: string }; homeTeam: FdTeam; awayTeam: FdTeam;
    score?: { fullTime?: { home: number | null; away: number | null } };
  }>;
}
interface RawScorers { scorers?: Array<{ player: { name: string }; team: FdTeam; goals: number }> }

const teamName = (t: FdTeam) => t.shortName || t.name;

export function mapStandings(json: RawStandings): StandingRow[] {
  const table = json.standings?.find(s => s.type === 'TOTAL')?.table ?? [];
  return table.map(r => ({
    position: r.position, team: teamName(r.team), played: r.playedGames, won: r.won, drawn: r.draw, lost: r.lost,
    goalsFor: r.goalsFor, goalsAgainst: r.goalsAgainst, goalDifference: r.goalDifference, points: r.points,
    isLiverpool: r.team.id === LFC_ID,
  }));
}

export function mapMatches(json: RawMatches): Match[] {
  return (json.matches ?? []).map(m => {
    const home = m.homeTeam.id === LFC_ID;
    const finished = m.status === 'FINISHED';
    const ft = m.score?.fullTime;
    return {
      id: m.id, utcDate: m.utcDate, finished, upcoming: m.status === 'SCHEDULED' || m.status === 'TIMED',
      competition: m.competition?.name ?? '', code: m.competition?.code ?? '', matchday: m.matchday ?? null,
      home, opponent: teamName(home ? m.awayTeam : m.homeTeam), venue: m.venue || undefined,
      gf: finished ? (home ? ft?.home : ft?.away) ?? null : null,
      ga: finished ? (home ? ft?.away : ft?.home) ?? null : null,
    };
  }).sort((a, b) => a.utcDate.localeCompare(b.utcDate));
}

export function mapScorers(json: RawScorers): Scorer[] {
  const all = (json.scorers ?? []).map(s => ({ name: s.player.name, team: teamName(s.team), goals: s.goals, isLiverpool: s.team.id === LFC_ID }));
  const mine = all.filter(s => s.isLiverpool);
  return (mine.length >= 2 ? mine : all).slice(0, 5);
}

export function resultOf(m: Match): Result | null {
  if (!m.finished || m.gf === null || m.ga === null) return null;
  return m.gf > m.ga ? 'W' : m.gf < m.ga ? 'L' : 'D';
}

export const lastFinished = (ms: Match[], n = 5) => ms.filter(m => m.finished).slice(-n).reverse();
export const nextUpcoming = (ms: Match[], n = 5) => ms.filter(m => m.upcoming && Date.parse(m.utcDate) > Date.now()).slice(0, n);

export function cumulativePoints(ms: Match[]): Array<{ mw: number; pts: number }> {
  let pts = 0;
  return ms.filter(m => m.code === 'PL' && m.finished && m.matchday !== null).map(m => {
    const r = resultOf(m);
    pts += r === 'W' ? 3 : r === 'D' ? 1 : 0;
    return { mw: m.matchday as number, pts };
  });
}

const TRANSFER = /\b(transfers?|sign(s|ed|ing|ings)?|bids?|fees?|deals?|loans?|targets?|moves?|contracts?)\b/i;
export const isRumour = (n: NewsItem) => TRANSFER.test(n.title) && (n.source === 'BBC Liverpool' || /liverpool/i.test(n.title));

export function ordinal(n: number): string {
  const v = n % 100;
  return v >= 11 && v <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
}

export type Group = 'GK' | 'DEF' | 'MID' | 'FWD';
export interface Player { id: number; name: string; first: string; surname: string; group: Group | null; age: number; nationality: string }
export interface Squad { players: Player[]; coach: string }
interface RawTeam { squad?: Array<{ id: number; name: string; position: string | null; dateOfBirth?: string; nationality?: string }>; coach?: { name?: string } }

const GROUPS: Record<string, Group> = { Goalkeeper: 'GK', Defence: 'DEF', Midfield: 'MID', Offence: 'FWD' };

export function mapSquad(json: RawTeam): Squad {
  const players = (json.squad ?? []).map(p => {
    const [first, ...rest] = p.name.split(' ');
    const born = p.dateOfBirth ? Date.parse(p.dateOfBirth) : NaN;
    return {
      id: p.id, name: p.name, first: rest.length ? first : '', surname: rest.length ? rest.join(' ') : p.name,
      group: (p.position && GROUPS[p.position]) || null,
      age: Number.isNaN(born) ? 0 : Math.floor((Date.now() - born) / 31_557_600_000),
      nationality: p.nationality ?? '',
    };
  });
  return { players, coach: json.coach?.name ?? '' };
}
