/**
 * Offline tests with a FAKE LeetCode response (test fixture only - never shipped as dashboard data).
 * They check parsing, streak maths, the heatmap grid and error handling without touching the network.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStreaks, fetchLeetCodeStats, parseCalendar } from '../shared/leetcode.js';
import { buildHeatmap } from '../shared/heatmap.js';

const ts = (iso: string) => String(Date.parse(iso) / 1000);

test('parseCalendar converts unix seconds to UTC dates', () => {
  const cal = parseCalendar(JSON.stringify({ [ts('2026-03-01')]: 3, [ts('2026-03-02')]: 0 }));
  assert.deepEqual(cal, { '2026-03-01': 3 });
});

test('computeStreaks handles gaps and a not-yet-submitted today', () => {
  const cal = { '2026-12-05': 1, '2026-12-06': 2, '2026-12-08': 1, '2026-12-09': 4 };
  const r = computeStreaks(cal, new Date('2026-12-10T10:00:00Z'));
  assert.equal(r.current, 2); // 8th + 9th (today is empty, yesterday counts)
  assert.equal(r.max, 2);
  assert.equal(r.activeDays, 4);
});

test('buildHeatmap covers 365 days and sums counts', () => {
  const h = buildHeatmap({ '2026-12-09': 5, '2020-01-01': 99 }, new Date('2026-12-10T00:00:00Z'));
  const cells = h.weeks.flat().filter(Boolean);
  assert.equal(cells.length, 365);
  assert.equal(h.total, 5);
});

function mockFetch(status: number, body: unknown) {
  globalThis.fetch = (async () =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })) as typeof fetch;
}

test('fetchLeetCodeStats normalises a response and calculates acceptance', async () => {
  mockFetch(200, {
    data: {
      allQuestionsCount: [{ difficulty: 'All', count: 10 }, { difficulty: 'Easy', count: 4 }, { difficulty: 'Medium', count: 4 }, { difficulty: 'Hard', count: 2 }],
      matchedUser: {
        username: 'tester',
        profile: { ranking: 1234, userAvatar: null, realName: '' },
        submitStats: {
          acSubmissionNum: [{ difficulty: 'All', count: 3, submissions: 5 }, { difficulty: 'Easy', count: 2, submissions: 3 }, { difficulty: 'Medium', count: 1, submissions: 2 }, { difficulty: 'Hard', count: 0, submissions: 0 }],
          totalSubmissionNum: [{ difficulty: 'All', count: 3, submissions: 20 }],
        },
        submissionCalendar: JSON.stringify({ [ts('2026-12-09')]: 2 }),
      },
      userContestRanking: null,
    },
  });
  const s = await fetchLeetCodeStats('tester');
  assert.equal(s.solved.all, 3);
  assert.equal(s.acceptanceRate, 25);
  assert.equal(s.contest, null);
  assert.equal(s.realName, null);
  assert.equal(s.ranking, 1234);
});

test('errors are classified', async () => {
  mockFetch(429, {});
  await assert.rejects(fetchLeetCodeStats('x'), { code: 'rate_limited' });
  mockFetch(200, { data: { matchedUser: null }, errors: [{ message: 'That user does not exist.' }] });
  await assert.rejects(fetchLeetCodeStats('x'), { code: 'not_found' });
});
