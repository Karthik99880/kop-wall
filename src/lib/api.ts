export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

const TIMEOUT_MS = 8000;
const MAX_RETRIES = 4;
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

interface Attempt<T> { ok: boolean; data?: T; error?: Error; retryable?: boolean; retryAfterMs?: number }

async function attempt<T>(url: string): Promise<Attempt<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (res.status === 429) {
      const header = Number(res.headers.get('retry-after'));
      return { ok: false, retryable: true, retryAfterMs: header > 0 ? header * 1000 : undefined, error: new ApiError('Rate limited', 429) };
    }
    if (!res.ok) return { ok: false, error: new ApiError(`Responded ${res.status}`, res.status) };
    return { ok: true, data: (await res.json()) as T };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, error: new ApiError(`Timed out after ${TIMEOUT_MS}ms`) };
    }
    return { ok: false, retryable: true, error: err as Error };
  } finally {
    clearTimeout(timer);
  }
}

export async function apiFetch<T>(url: string): Promise<T> {
  for (let n = 0; ; n++) {
    const r = await attempt<T>(url);
    if (r.ok) return r.data as T;
    if (r.retryable && n < MAX_RETRIES) {
      await sleep(r.retryAfterMs ?? Math.min(10_000, 700 * 2 ** n) + crypto.getRandomValues(new Uint32Array(1))[0] % 300);
      continue;
    }
    throw r.error;
  }
}
