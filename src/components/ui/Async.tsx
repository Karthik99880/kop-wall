import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';

interface Props<T> {
  q: UseQueryResult<T>;
  skeleton: ReactNode;
  empty: string;
  isEmpty?: (data: T) => boolean;
  children: (data: T) => ReactNode;
}

export default function Async<T>({ q, skeleton, empty, isEmpty, children }: Props<T>) {
  if (q.isPending) return <>{skeleton}</>;
  if (q.data === undefined) {
    return (
      <p className="state">
        Could not load this right now.
        <button type="button" onClick={() => q.refetch()}>Retry</button>
      </p>
    );
  }
  const none = isEmpty ? isEmpty(q.data) : Array.isArray(q.data) && q.data.length === 0;
  return none ? <p className="state">{empty}</p> : <>{children(q.data)}</>;
}
