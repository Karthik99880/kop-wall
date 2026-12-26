const TTL_MS = 60_000;
const entries = new Map<string, { value: Promise<unknown>; until: number }>();

// Failures are kept for the full TTL too, so repeated errors cannot use up the upstream quota.
export function memo<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = entries.get(key);
  if (hit && hit.until > Date.now()) return hit.value as Promise<T>;
  const value = load();
  entries.set(key, { value, until: Date.now() + TTL_MS });
  return value;
}
