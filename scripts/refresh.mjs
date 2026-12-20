import { writeFile } from 'node:fs/promises';
import { profileCard, contributionCard } from './cards.mjs';
import { fetchProfile, summarize } from './stats.mjs';

const stats = summarize(await fetchProfile(process.env.GITHUB_TOKEN));
for (const mobile of [false, true]) {
  const suffix = mobile ? '-mobile.svg' : '.svg';
  for (const [name, render] of [['profile', profileCard], ['contributions', contributionCard]]) {
    await writeFile(new URL('../assets/' + name + suffix, import.meta.url), render(stats, mobile));
  }
}
console.log(`${stats.month} through day ${stats.counts.length}: ${stats.total} contributions, ${stats.active} active days.`);
