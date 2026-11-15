import { motion } from 'motion/react';
import MonoLabel from '@/components/ui/MonoLabel';
import { KITS, setKit, useKit, type KitId } from '@/lib/kit';
import { SPRING_SNAP } from '@/lib/motion';

const SHIRT = 'M9 3 4 6 1 12l4 2 2-2v17h18V12l2 2 4-2-3-6-5-3c-1 2-3 3-5 3S10 5 9 3Z';

export default function KitPicker() {
  const kit = useKit();
  return (
    <div className="kit">
      <div className="wrap">
        <MonoLabel>Kit</MonoLabel>
        <div className="opts" role="group" aria-label="Choose a kit">
          {(Object.keys(KITS) as KitId[]).map(id => (
            <button key={id} type="button" aria-pressed={kit === id} onClick={() => setKit(id)}>
              <motion.svg className="shirt" viewBox="0 0 32 32" aria-hidden animate={{ y: kit === id ? -6 : 0, scale: kit === id ? 1.12 : 1 }} transition={SPRING_SNAP}>
                <path d={SHIRT} fill={KITS[id].swatch} stroke="var(--ink)" strokeWidth="1" />
              </motion.svg>
              {KITS[id].label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
