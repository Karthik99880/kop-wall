import { useId } from 'react';
import { motion } from 'motion/react';
import { SPRING_SNAP } from '@/lib/motion';

export default function Tabs({ items, value, onChange, label }: {
  items: Array<{ id: string; label: string }>; value: string; onChange: (id: string) => void; label: string;
}) {
  const layoutId = useId();
  return (
    <div className="ftabs" role="group" aria-label={label}>
      {items.map(t => (
        <button key={t.id} type="button" aria-pressed={value === t.id} onClick={() => onChange(t.id)}>
          {t.label}
          {value === t.id && <motion.span layoutId={layoutId} transition={SPRING_SNAP} aria-hidden className="ftab-mark" />}
        </button>
      ))}
    </div>
  );
}
