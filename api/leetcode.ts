/**
 * Vercel serverless function: GET /api/leetcode
 * Runs on the server, so the browser never talks to LeetCode directly (LeetCode blocks cross-origin
 * browser requests). No API keys or secrets are needed - it only reads public profile data.
 */
import { CONFIG } from '../shared/config.js';
import { fetchLeetCodeStats, LeetCodeError } from '../shared/leetcode.js';

interface Res {
  status(code: number): Res;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

export default async function handler(_req: unknown, res: Res) {
  try {
    const stats = await fetchLeetCodeStats(CONFIG.leetcodeUsername);
    // Cache at Vercel's edge for 10 minutes so visitors never hammer LeetCode.
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
    res.status(200).json(stats);
  } catch (e) {
    const err = e instanceof LeetCodeError ? e : new LeetCodeError('Unexpected server error.', 'upstream');
    const status = err.code === 'not_found' ? 404 : err.code === 'rate_limited' ? 429 : 502;
    res.setHeader('Cache-Control', 'no-store');
    res.status(status).json({ error: { code: err.code, message: err.message } });
  }
}
