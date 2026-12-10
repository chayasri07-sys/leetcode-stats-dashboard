import type { LeetCodeStats } from '../../shared/types';

export interface LoadResult {
  stats: LeetCodeStats;
  /** 'live' = fetched just now from LeetCode via /api/leetcode; 'snapshot' = saved stats.json written by the GitHub Action. */
  source: 'live' | 'snapshot';
  /** Explains why a snapshot was used, if it was. */
  notice: string | null;
}

const base = import.meta.env.BASE_URL;

async function readJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  const type = res.headers.get('content-type') ?? '';
  if (!type.includes('json')) throw new Error(`Not available (HTTP ${res.status}).`);
  const body = await res.json();
  if (!res.ok) {
    const msg = (body as { error?: { message?: string } })?.error?.message;
    throw new Error(msg ?? `Request failed (HTTP ${res.status}).`);
  }
  return body;
}

export async function loadStats(): Promise<LoadResult> {
  let liveError = 'Live data endpoint is not available on this host.';
  try {
    const stats = (await readJson(`${base}api/leetcode`)) as LeetCodeStats;
    return { stats, source: 'live', notice: null };
  } catch (e) {
    if (e instanceof Error) liveError = e.message;
  }

  try {
    const stats = (await readJson(`${base}stats.json?t=${Date.now()}`)) as LeetCodeStats;
    return { stats, source: 'snapshot', notice: liveError };
  } catch {
    throw new Error(
      `${liveError} No saved snapshot (stats.json) was found either. Run "npm run update-stats" or the "Update LeetCode stats" GitHub Action once to create it.`,
    );
  }
}
