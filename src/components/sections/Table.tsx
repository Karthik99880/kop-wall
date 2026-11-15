import Section from '@/components/ui/Section';
import Async from '@/components/ui/Async';
import Skeleton from '@/components/ui/Skeleton';
import { useStandings } from '@/lib/queries';

const COLS = ['P', 'W', 'D', 'L', 'GF', 'GA', 'GD', 'Pts'];
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th className="l">Pos</th><th className="l">Club</th>{COLS.map(c => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const SKELETON = (
  <Frame>
    {Array.from({ length: 8 }, (_, r) => (
      <tr key={r}>
        <td className="l" style={{ width: 56 }}><Skeleton /></td>
        <td className="l" style={{ width: '28%' }}><Skeleton /></td>
        {COLS.map(c => <td key={c}><Skeleton /></td>)}
      </tr>
    ))}
  </Frame>
);

export default function Table() {
  const q = useStandings();
  return (
    <Section id="table" n="03" title="Table" note="Premier League" tone="paper2">
      <Async q={q} skeleton={SKELETON} empty="The table is not available yet.">
        {rows => (
          <Frame>
            {rows.map(r => (
              <tr key={r.team} className={r.isLiverpool ? 'me' : undefined} data-row>
                <td className="l">{r.position}</td>
                <td className="l club">{r.team}</td>
                {[r.played, r.won, r.drawn, r.lost, r.goalsFor, r.goalsAgainst, signed(r.goalDifference), r.points].map((v, i) => <td key={i}>{v}</td>)}
              </tr>
            ))}
          </Frame>
        )}
      </Async>
    </Section>
  );
}
