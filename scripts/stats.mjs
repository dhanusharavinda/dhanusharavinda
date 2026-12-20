import { readFile } from 'node:fs/promises';

export async function fetchProfile(token) {
  if (!token) throw new Error('Set GITHUB_TOKEN to read the GitHub GraphQL API.');
  const query = await readFile(new URL('query.graphql', import.meta.url), 'utf8');
  let after = null;
  let profile;
  const repositories = [];
  do {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ query, variables: { after } }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
    const { data, errors } = await response.json();
    if (errors?.length) throw new Error(errors.map(e => e.message).join(', '));
    profile = data.user;
    const { nodes, pageInfo } = profile.repositories;
    repositories.push(...nodes);
    after = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  } while (after);
  if (repositories.length !== profile.repositories.totalCount) {
    throw new Error('Incomplete repository data');
  }
  profile.repositories.nodes = repositories;
  return profile;
}

export function summarize(profile) {
  const { weeks } = profile.contributionsCollection.contributionCalendar;
  const days = weeks.flatMap(w => w.contributionDays);
  const end = days.at(-1)?.date;
  const date = new Date(end + 'T00:00:00Z');
  const month = days.filter(d => d.date.startsWith(end.slice(0, 7)));
  if (days.length < 365 || month.length !== date.getUTCDate() ||
      days.some(({date, contributionCount: n}, i) =>
        !Number.isInteger(n) || n < 0 ||
        (i > 0 && Date.parse(date) - Date.parse(days[i - 1].date) !== 86400000))) {
    throw new Error('Invalid contribution calendar');
  }
  const counts = month.map(d => d.contributionCount);
  let streak = 0, longest = 0;
  for (const n of counts) {
    streak = n ? streak + 1 : 0;
    longest = Math.max(longest, streak);
  }
  const peak = Math.max(...counts);
  const total = counts.reduce((sum, n) => sum + n, 0);
  return {
    repos: profile.repositories.totalCount,
    stars: profile.repositories.nodes.reduce((sum, r) => sum + (r.isFork ? 0 : r.stargazerCount), 0),
    followers: profile.followers.totalCount,
    year: days.slice(-365).reduce((sum, d) => sum + d.contributionCount, 0),
    month: date.toLocaleString('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }),
    length: new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate(),
    counts, total, peak, longest,
    bestDay: peak ? counts.indexOf(peak) + 1 : null,
    average: (total / counts.length).toFixed(1),
    active: counts.filter(Boolean).length,
  };
}
