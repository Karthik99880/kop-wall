import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { KITS, useKit } from '@/lib/kit';

type Fx = { destroy(): void; setOptions(o: Record<string, unknown>): void };

const mix = (hex: string) => [1, 3, 5].reduce((n, i) => (n << 8) | Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.28 + 10 * 0.72), 0);

function webgl() {
  try { return !!document.createElement('canvas').getContext('webgl'); } catch { return false; }
}

export default function VantaBackdrop() {
  const el = useRef<HTMLDivElement>(null);
  const fx = useRef<Fx | null>(null);
  const reduced = useReducedMotion();
  const color = mix(KITS[useKit()].fill);
  const colorRef = useRef(color);
  colorRef.current = color;
  const [on, setOn] = useState(false);
  const ok = useRef(typeof document !== 'undefined' && webgl());

  useEffect(() => {
    if (reduced || !ok.current || !el.current) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(el.current);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!on || reduced || !el.current) return;
    let dead = false;
    Promise.all([import('three'), import('vanta/dist/vanta.waves.min')]).then(([THREE, mod]) => {
      if (dead || !el.current) return;
      fx.current = mod.default({
        el: el.current, THREE, mouseControls: false, touchControls: false, gyroControls: false,
        color: colorRef.current, shininess: 18, waveHeight: 12, waveSpeed: 0.35, zoom: 0.85,
      });
    }).catch(() => undefined);
    return () => { dead = true; fx.current?.destroy(); fx.current = null; };
  }, [on, reduced]);

  useEffect(() => { fx.current?.setOptions({ color }); }, [color]);

  return <div ref={el} aria-hidden className="vanta" />;
}
