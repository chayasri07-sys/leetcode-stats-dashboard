import type { DifficultyCounts, LeetCodeStats } from './types.js';

const ENDPOINT = 'https://leetcode.com/graphql';

/** One request fetches everything we need. */
const QUERY = `
query dashboard($username: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $username) {
    username
    profile { ranking userAvatar realName }
    submitStats {
      acSubmissionNum { difficulty count submissions }
      totalSubmissionNum { difficulty count submissions }
    }
    submissionCalendar
  }
  userContestRanking(username: $username) {
    attendedContestsCount
    rating
    globalRanking
    topPercentage
  }
}`;

export type LeetCodeErrorCode = 'not_found' | 'rate_limited' | 'network' | 'upstream';

export class LeetCodeError extends Error {
  code: LeetCodeErrorCode;
  constructor(message: string, code: LeetCodeErrorCode) {
    super(message);
    this.name = 'LeetCodeError';
    this.code = code;
  }
}

interface CountRow { difficulty: string; count: number; submissions?: number }

const pick = (rows: CountRow[] | null | undefined, difficulty: string) =>
  rows?.find((r) => r.difficulty === difficulty);

const asNumber = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;

function toCounts(rows: CountRow[] | null | undefined): DifficultyCounts | null {
  if (!rows?.length) return null;
  return {
    all: pick(rows, 'All')?.count ?? 0,
    easy: pick(rows, 'Easy')?.count ?? 0,
    medium: pick(rows, 'Medium')?.count ?? 0,
    hard: pick(rows, 'Hard')?.count ?? 0,
  };
}

/** LeetCode returns a JSON string: { "<unix seconds>": count }. Convert to { "YYYY-MM-DD": count }. */
export function parseCalendar(raw: unknown): Record<string, number> {
  if (typeof raw !== 'string' || !raw) return {};
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {};
  }
  const out: Record<string, number> = {};
  for (const [ts, count] of Object.entries(parsed)) {
    const n = Number(count);
    const t = Number(ts);
    if (!Number.isFinite(n) || !Number.isFinite(t) || n <= 0) continue;
    const day = new Date(t * 1000).toISOString().slice(0, 10);
    out[day] = (out[day] ?? 0) + n;
  }
  return out;
}

const DAY = 86_400_000;
const dayStart = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
const key = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Streaks computed from the calendar window. If today has no submission yet, yesterday keeps the streak alive. */
export function computeStreaks(calendar: Record<string, number>, now: Date = new Date()) {
  const days = Object.keys(calendar).sort();
  if (!days.length) return { current: 0, max: 0, activeDays: 0 };

  let max = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of days) {
    const ms = Date.parse(d);
    run = prev !== null && ms - prev === DAY ? run + 1 : 1;
    max = Math.max(max, run);
    prev = ms;
  }

  let cursor = dayStart(now);
  if (!calendar[key(cursor)]) cursor -= DAY;
  let current = 0;
  while (calendar[key(cursor)]) {
    current += 1;
    cursor -= DAY;
  }
  return { current, max, activeDays: days.length };
}

interface GraphQLResponse {
  data?: {
    allQuestionsCount?: CountRow[] | null;
    matchedUser?: {
      username: string;
      profile?: { ranking?: number; userAvatar?: string; realName?: string } | null;
      submitStats?: {
        acSubmissionNum?: CountRow[];
        totalSubmissionNum?: CountRow[];
      } | null;
      submissionCalendar?: string;
    } | null;
    userContestRanking?: {
      attendedContestsCount?: number;
      rating?: number;
      globalRanking?: number;
      topPercentage?: number;
    } | null;
  };
  errors?: { message: string }[];
}

export async function fetchLeetCodeStats(username: string): Promise<LeetCodeStats> {
  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
        'User-Agent': 'leetcode-stats-dashboard (personal portfolio project)',
      },
      body: JSON.stringify({ query: QUERY, variables: { username } }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new LeetCodeError('Could not reach LeetCode (network error or timeout).', 'network');
  }

  if (res.status === 429) throw new LeetCodeError('LeetCode is rate limiting requests. Try again in a few minutes.', 'rate_limited');
  if (!res.ok) throw new LeetCodeError(`LeetCode responded with HTTP ${res.status}.`, 'upstream');

  let json: GraphQLResponse;
  try {
    json = (await res.json()) as GraphQLResponse;
  } catch {
    throw new LeetCodeError('LeetCode returned a response that is not valid JSON.', 'upstream');
  }

  const user = json.data?.matchedUser;
  if (!user) {
    const detail = json.errors?.[0]?.message;
    throw new LeetCodeError(
      detail ? `LeetCode error: ${detail}` : `No LeetCode user named "${username}" was found.`,
      detail && !/not exist|not found/i.test(detail) ? 'upstream' : 'not_found',
    );
  }

  const ac = user.submitStats?.acSubmissionNum;
  const total = user.submitStats?.totalSubmissionNum;
  const solved = toCounts(ac) ?? { all: 0, easy: 0, medium: 0, hard: 0 };
  const acceptedSubs = asNumber(pick(ac, 'All')?.submissions);
  const totalSubs = asNumber(pick(total, 'All')?.submissions);
  const acceptance =
    acceptedSubs !== null && totalSubs !== null && totalSubs > 0
      ? Math.round((acceptedSubs / totalSubs) * 1000) / 10
      : null;

  const c = json.data?.userContestRanking;
  const contest =
    c && asNumber(c.rating) !== null
      ? {
          rating: Math.round(c.rating as number),
          globalRanking: asNumber(c.globalRanking),
          attended: asNumber(c.attendedContestsCount) ?? 0,
          topPercentage: asNumber(c.topPercentage),
        }
      : null;

  const calendar = parseCalendar(user.submissionCalendar);
  const streaks = computeStreaks(calendar);

  return {
    username: user.username,
    profileUrl: `https://leetcode.com/u/${user.username}/`,
    realName: user.profile?.realName || null,
    avatar: user.profile?.userAvatar || null,
    fetchedAt: new Date().toISOString(),
    solved,
    totals: toCounts(json.data?.allQuestionsCount),
    totalSubmissions: totalSubs,
    acceptedSubmissions: acceptedSubs,
    acceptanceRate: acceptance,
    ranking: asNumber(user.profile?.ranking) || null,
    contest,
    currentStreak: streaks.current,
    maxStreak: streaks.max,
    activeDays: streaks.activeDays,
    calendar,
  };
}
