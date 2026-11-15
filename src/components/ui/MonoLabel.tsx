import type { CSSProperties, ReactNode } from 'react';

export default function MonoLabel({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <span className={`lab ${className}`} style={style}>{children}</span>;
}
