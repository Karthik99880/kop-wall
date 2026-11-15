import { motion, useReducedMotion } from 'motion/react';
import { SPRING_SOFT } from '@/lib/motion';
import { FORMATIONS } from '@/lib/tactics';
import type { Player } from '@/lib/football';

const H = 140;
const L = { stroke: 'var(--on-carbon)', strokeWidth: 0.35, fill: 'none', opacity: 0.55 };

interface Props { formation: string; xi: Array<Player | null>; onPick: (slot: number) => void; svgRef: React.Ref<SVGSVGElement> }

export default function Pitch({ formation, xi, onPick, svgRef }: Props) {
  const reduced = useReducedMotion();
  return (
    <svg ref={svgRef} className="pitch" viewBox={`0 0 100 ${H}`} role="group" aria-label={`Pitch, ${formation}`}>
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x="0" y={i * 14} width="100" height="14" fill={i % 2 ? 'var(--carbon-3)' : 'var(--carbon-2)'} />
      ))}
      <rect x="3" y="3" width="94" height={H - 6} {...L} />
      <line x1="3" x2="97" y1={H / 2} y2={H / 2} {...L} />
      <circle cx="50" cy={H / 2} r="9" {...L} />
      <rect x="22" y="3" width="56" height="18" {...L} />
      <rect x="22" y={H - 21} width="56" height="18" {...L} />
      <rect x="36" y="3" width="28" height="7" {...L} />
      <rect x="36" y={H - 10} width="28" height="7" {...L} />
      {FORMATIONS[formation].map((s, i) => {
        const p = xi[i];
        if (!p) return null;
        return (
          <motion.g
            key={p.id} data-slot={i} role="button" tabIndex={0} className="marker" aria-label={`${p.name}, change player`}
            initial={false} animate={{ x: s.x, y: s.y }} transition={reduced ? { duration: 0 } : SPRING_SOFT}
            onClick={() => onPick(i)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(i); } }}
          >
            <circle r="3.6" fill="var(--accent)" />
            <text y="8" textAnchor="middle" className="mlabel">{p.surname}</text>
          </motion.g>
        );
      })}
    </svg>
  );
}
