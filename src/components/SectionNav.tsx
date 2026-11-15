import { useState, useEffect, useId, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useLenis } from 'lenis/react';
import { SPRING_SNAP } from '@/lib/motion';

export interface SectionItem { id: string; n: string; label: string }

export default function SectionNav({ sections }: { sections: SectionItem[] }) {
  const [active, setActive] = useState(sections[0]?.id ?? '');
  const layoutId = useId();
  const lenis = useLenis();
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const rail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = rail.current;
    const btn = box?.querySelector<HTMLElement>('[data-on]');
    if (!box || !btn) return;
    box.scrollTo({ left: btn.offsetLeft - (box.clientWidth - btn.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
  }, [active, reduced]);

  useEffect(() => {
    let obs: IntersectionObserver | undefined;
    let timer: ReturnType<typeof setTimeout>;
    const attach = () => {
      const els = sections.map(s => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
      if (!els.length) { timer = setTimeout(attach, 250); return; }
      obs = new IntersectionObserver(
        entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }),
        { rootMargin: '-35% 0px -60% 0px', threshold: 0 },
      );
      els.forEach(el => obs!.observe(el));
    };
    timer = setTimeout(attach, 100);
    return () => { clearTimeout(timer); obs?.disconnect(); };
  }, [sections]);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -56, duration: 1.2 });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav className="nav" aria-label="Sections">
      <div ref={rail} className="wrap">
        {sections.map(s => {
          const on = active === s.id;
          return (
            <button key={s.id} onClick={() => jump(s.id)} data-on={on ? '' : undefined}>
              <i>{s.n}</i>{s.label}
              {on && <motion.span layoutId={layoutId} transition={SPRING_SNAP} aria-hidden className="mark" />}
            </button>
          );
        })}
      </div>
      {!reduced && <motion.div aria-hidden className="bar" style={{ scaleX: progress }} />}
    </nav>
  );
}
