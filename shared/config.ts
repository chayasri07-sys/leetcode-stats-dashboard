/**
 * Single place to configure the project.
 * Change these values if usernames or the repository name change.
 */
export const CONFIG = {
  leetcodeUsername: 'Chayasri07',
  githubUsername: 'chayasri07-sys',
  /** Name of the GitHub repository that holds THIS project. */
  repoName: 'leetcode-stats-dashboard',
  /** Fill in after you deploy (Vercel / GitHub Pages). Used in the generated README links. */
  dashboardUrl: 'https://chayasri07-sys.github.io/leetcode-stats-dashboard/',
} as const;

export const leetcodeProfileUrl = (u: string) => `https://leetcode.com/u/${u}/`;
export const githubProfileUrl = (u: string) => `https://github.com/${u}`;
