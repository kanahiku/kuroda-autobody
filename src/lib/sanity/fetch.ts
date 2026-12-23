import { sanityClient } from './client';

/**
 * How long one server instance reuses a query result. Short on purpose: it exists to share the site-wide
 * documents (navigation, notice, page photos …) between pages rendered in the same burst, e.g. after a publish.
 * Long-lived caching is the job of ISR (astro.config.ts). The revalidate webhook waits longer than this
 * before re-rendering, so a page is never rebuilt from a copy that predates the publish.
 */
export const SANITY_MEMORY_TTL_MS = 5_000;

type Entry = { expires: number; result: Promise<unknown> };

const cache = new Map<string, Entry>();

/**
 * The one way the site reads Sanity: published content, through the API CDN, with identical queries shared
 * while in flight and for SANITY_MEMORY_TTL_MS. Failed requests are not kept. Treat results as read-only.
 */
export function sanityFetch<T>(query: string, params: Record<string, unknown> = {}): Promise<T> {
  const now = Date.now();
  const key = JSON.stringify([query, params]);
  const hit = cache.get(key);
  if (hit && hit.expires > now) return hit.result as Promise<T>;

  for (const [oldKey, entry] of cache) if (entry.expires <= now) cache.delete(oldKey);

  // `noStale`: ISR keeps what we render for a long time, so never accept a stale-while-revalidate CDN answer.
  const result = sanityClient.fetch<T>(query, params, { cacheMode: 'noStale' });
  const entry: Entry = { expires: now + SANITY_MEMORY_TTL_MS, result };
  cache.set(key, entry);
  result.catch(() => {
    if (cache.get(key) === entry) cache.delete(key);
  });
  return result;
}
