import type { ReactNode } from 'react';
import Reveal from '@/components/motion/Reveal';
import MonoLabel from '@/components/ui/MonoLabel';

export default function Section({ id, n, title, note, tone = 'paper', children }: {
  id: string; n: string; title: string; note?: string; tone?: 'paper' | 'paper2' | 'band'; children: ReactNode;
}) {
  return (
    <Reveal id={id} className={tone === 'band' ? 'section band' : tone === 'paper2' ? 'section alt' : 'section'}>
      <div className="wrap sec">
        <div className="head">
          <span className="big" aria-hidden>{n}</span>
          <h2>{title}</h2>
          {note && <MonoLabel>{note}</MonoLabel>}
        </div>
        {children}
      </div>
    </Reveal>
  );
}
