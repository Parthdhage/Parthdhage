import { readFile, writeFile } from 'node:fs/promises';

const username = 'Parthdhage';
const options = { headers: { 'User-Agent': 'parthdhage-profile', Accept: 'application/vnd.github+json' } };
if (process.env.GH_TOKEN) options.headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;

async function read(url, type, fallback) {
  if (fallback) return readFile(fallback, 'utf8').then(text => type === 'json' ? JSON.parse(text) : text);
  const response = await fetch(url, type === 'json' ? options : undefined);
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  return response[type]();
}

const [repositories, calendar] = await Promise.all([
  read(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`, 'json', process.argv[2]),
  read(`https://github.com/users/${username}/contributions`, 'text', process.argv[3]),
]);
const dates = new Map([...calendar.matchAll(/data-date="(\d{4}-\d{2}-\d{2})" id="([^"]+)"/g)]
  .map(([, date, id]) => [id, date]));
const counts = [...calendar.matchAll(/<tool-tip[^>]+for="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on/g)]
  .filter(([, id]) => dates.has(id))
  .map(([, id, number]) => [dates.get(id), number === 'No' ? 0 : Number(number.replaceAll(',', ''))])
  .sort(([first], [second]) => first.localeCompare(second));
if (counts.length < 360) throw new Error('GitHub contribution calendar was incomplete');
const day = 86400000;
const today = Date.parse(counts.at(-1)[0]);
const year = counts.filter(([date]) => Date.parse(date) > today - 365 * day);
let longest = 0;
let running = 0;
for (const [, count] of year) {
  running = count ? running + 1 : 0;
  longest = Math.max(longest, running);
}
const current = year.at(-1)[1] ? running : year.slice(0, -1).reverse().findIndex(([, count]) => !count);
const contributionTotal = year.reduce((sum, [, count]) => sum + count, 0);
const projects = repositories.filter(repo => !repo.fork && repo.name.toLowerCase() !== username.toLowerCase());
const languages = new Map();
for (const repo of projects) {
  if (repo.language) languages.set(repo.language, (languages.get(repo.language) ?? 0) + 1);
}
const colors = ['#f2ff3d', '#8fccc3', '#a7a2e0', '#d79b80'];
const escape = text => String(text).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
const write = (x, y, value, options = '') => `<text x="${x}" y="${y}" ${options}>${escape(value)}</text>`;
const top = [...languages].sort((a, b) => b[1] - a[1]).slice(0, 4);
const languageRows = top.map(([language, count], index) => {
  const y = 273 + index * 24;
  return `<circle cx="44" cy="${y - 4}" r="4" fill="${colors[index]}"/>${write(56, y, language)}${write(290, y, count, 'text-anchor="end"')}`;
}).join('');
const updates = projects.slice(0, 3).map((repo, index) => {
  const name = repo.name.length > 35 ? repo.name.slice(0, 32) + '…' : repo.name;
  return write(385, 273 + index * 24, `${repo.pushed_at.slice(0, 10)}  ${name}`, 'font-size="12"');
}).join('');
const numbers = [
  ['PUBLIC CONTRIBUTIONS', contributionTotal], ['CURRENT STREAK', `${Math.max(0, current)} days`], ['LONGEST STREAK', `${longest} days`],
].map(([label, value], index) => {
  const x = 40 + index * 227;
  return write(x, 119, label, 'font-size="12" fill="#afc5be"') +
    write(x, 157, value, 'font-size="30" font-weight="bold" fill="#f2ff3d"');
}).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 392" role="img" aria-labelledby="title desc">
<title id="title">Parth Dhage · public GitHub activity</title>
<desc id="desc">${contributionTotal} contributions in the last 365 days. Current streak ${Math.max(0, current)} days. Longest streak ${longest} days.</desc>
<rect width="760" height="392" rx="14" fill="#102f37"/>
<g fill="#edf1ed" font-family="ui-monospace, SFMono-Regular, Consolas, monospace" font-size="14">
${write(40, 53, 'GITHUB ACTIVITY', 'font-size="25" font-weight="bold"')}
${write(40, 80, 'PUBLIC ACTIVITY · LAST 365 DAYS', 'font-size="12" fill="#afc5be"')}
${numbers}
<path d="M40 190H720 M348 220V347" stroke="#476467"/>
${write(40, 235, 'PRIMARY REPOSITORY LANGUAGES', 'font-size="12" fill="#afc5be"')}
${write(385, 235, 'RECENT REPOSITORY UPDATES', 'font-size="12" fill="#afc5be"')}
${languageRows}${updates}
${write(40, 370, `Calendar through ${year.at(-1)[0]} · Languages counted by repository`, 'font-size="11" fill="#afc5be"')}
</g></svg>\n`;
await writeFile(new URL('../assets/activity.svg', import.meta.url), svg);
