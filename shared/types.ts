export interface DifficultyCounts {
  all: number;
  easy: number;
  medium: number;
  hard: number;
}

export interface ContestInfo {
  rating: number;
  globalRanking: number | null;
  attended: number;
  topPercentage: number | null;
}

/** Normalised statistics. `null` always means "LeetCode did not give us this value". */
export interface LeetCodeStats {
  username: string;
  profileUrl: string;
  realName: string | null;
  avatar: string | null;
  /** ISO timestamp of when the data was fetched from LeetCode. */
  fetchedAt: string;
  solved: DifficultyCounts;
  /** Total number of problems on LeetCode per difficulty (null if not returned). */
  totals: DifficultyCounts | null;
  totalSubmissions: number | null;
  acceptedSubmissions: number | null;
  /** Percentage 0-100, one decimal. */
  acceptanceRate: number | null;
  /** LeetCode site ranking from the public profile. */
  ranking: number | null;
  contest: ContestInfo | null;
  /** Streaks are calculated from `calendar` (roughly the last 12 months). */
  currentStreak: number | null;
  maxStreak: number | null;
  activeDays: number | null;
  /** 'YYYY-MM-DD' (UTC) -> number of submissions that day. */
  calendar: Record<string, number>;
}
