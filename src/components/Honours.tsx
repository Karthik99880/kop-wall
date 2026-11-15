import AnimatedNumber from '@/components/motion/AnimatedNumber';
import MonoLabel from '@/components/ui/MonoLabel';
import { HONOURS } from '@/lib/honours';

export function Honours() {
  return (
    <section className="honours" aria-label="Honours">
      <div className="wrap">
        <MonoLabel>Honours</MonoLabel>
        <ul>
          {HONOURS.map(h => (
            <li key={h.label}>
              <b><AnimatedNumber value={h.n} /></b>
              <MonoLabel>{h.label}</MonoLabel>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
