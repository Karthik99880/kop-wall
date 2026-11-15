const GB = 'en-GB';

export const fmtDay = (iso: string) => new Date(iso).toLocaleDateString(GB, { day: '2-digit', month: 'short' });
export const fmtLongDay = (iso: string) =>
  `${new Date(iso).toLocaleDateString(GB, { weekday: 'short' })} ${fmtDay(iso)}`;
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString(GB, { hour: '2-digit', minute: '2-digit' });

export function ago(then: number, now: number): string {
  const m = Math.max(0, Math.floor((now - then) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`;
}
