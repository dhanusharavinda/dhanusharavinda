import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from './stats.mjs';
import { profileCard, contributionCard } from './cards.mjs';

function calendar(end, tail) {
  const contributionDays = Array.from({ length: 365 }, (_, i) => ({
    date: new Date(Date.parse(end) - (364 - i) * 86400000).toISOString().slice(0, 10),
    contributionCount: i < 365 - tail.length ? 0 : tail[i - 365 + tail.length],
  }));
  return {
    followers: { totalCount: 1 },
    repositories: { totalCount: 2, nodes: [
      { isFork: true, stargazerCount: 10 }, { isFork: false, stargazerCount: 3 },
    ] },
    contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays }] } },
  };
}

test('count only this month, keep the first peak, and exclude stars on forks', () => {
  const s = summarize(calendar('2026-03-05', [20, 1, 4, 4, 0, 1]));
  assert.deepEqual([s.total, s.peak, s.bestDay, s.active, s.average, s.longest], [10, 4, 2, 4, '2.0', 3]);
  assert.deepEqual([s.year, s.stars], [30, 3]);
});

test('February length respects leap years', () => {
  assert.equal(summarize(calendar('2024-02-29', [1])).length, 29);
  assert.equal(summarize(calendar('2025-02-01', [1])).length, 28);
});

test('a new month has no best day until there is activity', () => {
  const s = summarize(calendar('2027-01-01', [5, 0]));
  assert.equal(s.bestDay, null);
  assert.equal(s.average, '0.0');
  assert.equal(s.longest, 0);
  assert.equal(s.month, 'January 2027');
  assert.equal(s.year, 5);
});

test('reject incomplete calendars instead of publishing misleading data', () => {
  const data = calendar('2026-11-18', []);
  data.contributionsCollection.contributionCalendar.weeks[0].contributionDays.splice(3, 1);
  assert.throws(() => summarize(data), /Invalid contribution calendar/);
});

test('both layouts render valid numbers and one marker on every possible day', () => {
  for (let d = 1; d <= 31; d++) {
    const s = summarize(calendar('2026-12-' + String(d).padStart(2, '0'), [0, 23, d % 2 ? 0 : 35]));
    for (const mobile of [false, true]) {
      const chart = contributionCard(s, mobile);
      assert.equal(chart.match(/Today/g)?.length, 1);
      assert.doesNotMatch(chart + profileCard(s, mobile), /NaN|undefined|Infinity|<script/);
    }
  }
});
