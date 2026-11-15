import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { mapMatches, mapScorers, mapSquad, mapStandings, type NewsItem, type RawMatches } from '@/lib/football';

const MIN = 60_000;
const opts = { retry: 1, refetchOnWindowFocus: false } as const;
const FD = '/api/fd';

export const useStandings = () => useQuery({
  queryKey: ['standings'], staleTime: 30 * MIN, ...opts,
  queryFn: async () => mapStandings(await apiFetch(`${FD}/competitions/PL/standings`)),
});

export const useMatches = () => useQuery({
  queryKey: ['matches'], staleTime: 5 * MIN, ...opts,
  queryFn: async () => mapMatches(await apiFetch<RawMatches>(`${FD}/teams/64/matches`)),
});

export const useLastSeasonMatches = () => {
  const d = new Date();
  const last = (d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1) - 1;
  return useQuery({
    queryKey: ['matches', last], staleTime: 24 * 60 * MIN, ...opts,
    queryFn: async () => mapMatches(await apiFetch<RawMatches>(`${FD}/teams/64/matches?season=${last}`)),
  });
};

export const useScorers = () => useQuery({
  queryKey: ['scorers'], staleTime: 60 * MIN, ...opts,
  queryFn: async () => mapScorers(await apiFetch(`${FD}/competitions/PL/scorers?limit=50`)),
});

export const useNews = () => useQuery({
  queryKey: ['news'], staleTime: 10 * MIN, ...opts,
  queryFn: () => apiFetch<NewsItem[]>('/api/news'),
});

export const useSquad = () => useQuery({
  queryKey: ['squad'], staleTime: 6 * 60 * MIN, ...opts,
  queryFn: async () => mapSquad(await apiFetch(`${FD}/teams/64`)),
});
