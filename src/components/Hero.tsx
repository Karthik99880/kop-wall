import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { EASE_OUT, SPRING_SOFT } from '@/lib/motion';
import { Link } from 'wouter';
import { RUN_IN_NAME, SEASON, SITE_NAME } from '@/lib/site';
import MonoLabel from '@/components/ui/MonoLabel';
import HeroStats from '@/components/HeroStats';
import VantaBackdrop from '@/components/VantaBackdrop';

const START = 0.15;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const fade = useTransform(scrollYProgress, [0.25, 1], [1, 0.15]);

  return (
    <header ref={ref} className="hero">
      <VantaBackdrop />
      <div className="scrim" aria-hidden />
      <div className="wrap hero-in">
        <div className="hero-top">
          <MonoLabel>Unofficial fan dashboard / {SEASON}</MonoLabel>
          <MonoLabel><Link href="/run-in">{RUN_IN_NAME} &rarr;</Link></MonoLabel>
        </div>
        <div className="hero-title">
          <motion.h1 aria-label={SITE_NAME} style={reduced ? undefined : { y: titleY, opacity: fade }}>
            {SITE_NAME.split(' ').map((word, w, words) => {
              const offset = words.slice(0, w).reduce((n, x) => n + x.length, 0);
              return (
                <span key={w} aria-hidden className="word">
                  {word.split('').map((ch, i) => (
                    <motion.span
                      key={i}
                      style={{ display: 'inline-block' }}
                      initial={{ y: '115%', rotate: 8 }}
                      animate={{ y: '0%', rotate: 0 }}
                      transition={{ ...SPRING_SOFT, delay: START + (offset + i) * 0.045 }}
                    >
                      {ch}
                    </motion.span>
                  ))}
                </span>
              );
            })}
          </motion.h1>
          <motion.div
            className="hero-rule" aria-hidden
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
            transition={{ duration: 1, ease: EASE_OUT, delay: START + 0.6 }}
          />
          <p>Every result, fixture and rumour in one calm place, kept up to date through the season.</p>
        </div>
        <HeroStats />
        <div className="cue" aria-hidden>
          <MonoLabel>Scroll</MonoLabel>
          <motion.i initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 1.2, ease: EASE_OUT, delay: 1.6 }} />
        </div>
      </div>
    </header>
  );
}
