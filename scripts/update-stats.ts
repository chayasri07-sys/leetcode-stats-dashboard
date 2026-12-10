/**
 * Fetches LeetCode data and refreshes every generated file:
 *   public/stats.json              snapshot used by the dashboard when live data is unavailable
 *   assets/leetcode-card.svg       stats card for the GitHub README
 *   assets/leetcode-heatmap.svg    heatmap for the GitHub README
 *   README.md                      the block between the LEETCODE-STATS markers
 *
 * Run with: npm run update-stats   (also run by .github/workflows/update-stats.yml)
 * If LeetCode cannot be reached the script exits with an error and changes NOTHING.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { CONFIG, githubProfileUrl, leetcodeProfileUrl } from '../shared/config.js';
import { fetchLeetCodeStats } from '../shared/leetcode.js';
import { renderCard, renderHeatmap } from './svg.js';

const START = '<!-- LEETCODE-STATS:START -->';
const END = '<!-- LEETCODE-STATS:END -->';
const dashboardUrl = process.env.DASHBOARD_URL || CONFIG.dashboardUrl;
const nf = (n: number | null, suffix = '') => (n === null ? 'Unavailable' : `${n.toLocaleString('en-US')}${suffix}`);

async function main() {
  console.log(`Fetching LeetCode data for ${CONFIG.leetcodeUsername}...`);
  const stats = await fetchLeetCodeStats(CONFIG.leetcodeUsername);

  await mkdir('public', { recursive: true });
  await mkdir('assets', { recursive: true });
  await writeFile('public/stats.json', JSON.stringify(stats, null, 2) + '\n');
  await writeFile('assets/leetcode-card.svg', renderCard(stats));
  await writeFile('assets/leetcode-heatmap.svg', renderHeatmap(stats));

  const block = `${START}
| Metric | Value |
| --- | --- |
| Solved | **${nf(stats.solved.all)}** (Easy ${nf(stats.solved.easy)} · Medium ${nf(stats.solved.medium)} · Hard ${nf(stats.solved.hard)}) |
| Submissions | ${nf(stats.totalSubmissions)} |
| Acceptance rate | ${nf(stats.acceptanceRate, '%')} |
| Ranking | ${stats.ranking === null ? 'Unavailable' : '#' + nf(stats.ranking)} |
| Contest rating | ${stats.contest ? nf(stats.contest.rating) : 'Unavailable'} |
| Current / max streak | ${nf(stats.currentStreak, ' days')} / ${nf(stats.maxStreak, ' days')} |

_Last updated: ${stats.fetchedAt.slice(0, 16).replace('T', ' ')} UTC_
${END}`;

  const readme = await readFile('README.md', 'utf8');
  if (readme.includes(START) && readme.includes(END)) {
    const next = readme.replace(new RegExp(`${START}[\\s\\S]*?${END}`), () => block);
    await writeFile('README.md', next);
  } else {
    console.warn('README markers not found - skipped README update.');
  }

  console.log(`Done. ${stats.solved.all} problems solved, ${Object.keys(stats.calendar).length} active days.`);
  console.log(`Profile: ${leetcodeProfileUrl(CONFIG.leetcodeUsername)} | GitHub: ${githubProfileUrl(CONFIG.githubUsername)} | Dashboard: ${dashboardUrl}`);
}

main().catch((e) => {
  console.error('Update failed:', e instanceof Error ? e.message : e);
  process.exit(1);
});
