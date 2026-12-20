import { readFileSync } from 'node:fs';

const portrait = readFileSync(new URL('portrait.txt', import.meta.url), 'utf8').trimEnd().split(/\r?\n/);
const base = '#1e1e2e', ink = '#cdd6f4', muted = '#a6adc8', line = '#626582';
const lavender = '#cba6f7', blue = '#89b4fa', mint = '#94e2d5', rose = '#f5c2e7';
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function svg(title, w, h, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Consolas, 'Liberation Mono', 'DejaVu Sans Mono', monospace" role="img">
<title>${esc(title)}</title>
<rect width="${w}" height="${h}" rx="16" fill="${base}"/>
${content.join('\n')}
</svg>\n`;
}

function text(x, y, value, color = ink, size = 16, align = 'start', bold = false, width = 0) {
  const fit = width ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : '';
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${align}"${bold ? ' font-weight="bold"' : ''}${fit}>${esc(value)}</text>`;
}

function rect(x, y, w, h, color) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
}

function artColor(ch, x, y) {
  if (y >= 34) return y === 34 ? lavender : line;
  if (x < 32 && y < 18) return ch === '+' ? mint : ch === '.' ? blue : '#f9e2af';
  if (y >= 26 && x >= 29 && x <= 50) {
    if ('>_'.includes(ch)) return base;
    return ch === '#' ? '#b4e4ff' : '#89b4fa';
  }
  if ('@#'.includes(ch)) return y >= 21 && x >= 40 ? rose : '#f5f2ff';
  if ('MNHz'.includes(ch)) return '#ffdfc7';
  if ('ZKX%'.includes(ch)) return y < 10 || x < 30 || y > 20 ? '#f5a1c9' : '#fab387';
  if ('sax'.includes(ch)) return ch === 'x' ? '#b09be8' : '#d1b3fa';
  if ('RB'.includes(ch)) return '#afc8f4';
  if ('?!/|'.includes(ch)) return '#c7b5fb';
  return '#9d9fd2';
}

// Position each character on a fixed grid, even when the browser substitutes fonts.
function avatar(mobile) {
  const rows = portrait.map((row, y) => {
    let spans = '', last = '';
    const xs = [];
    for (let x = 0; x < row.length; x++) {
      if (row[x] === ' ') continue;
      xs.push(x * 5);
      const color = artColor(row[x], x, y);
      if (color !== last) {
        spans += (last ? '</tspan>' : '') + `<tspan fill="${color}">`;
        last = color;
      }
      spans += esc(row[x]);
    }
    return `<text x="${xs.join(' ')}" y="${(y * 9.7).toFixed(1)}">${spans}</tspan></text>`;
  });
  const transform = mobile ? 'translate(113 31) scale(.8)' : 'translate(14 75) scale(1.02 1.05)';
  return `<g transform="${transform}" font-size="9.5" font-weight="bold">${rows.join('\n')}</g>`;
}

const bio = [
  ['Name', 'Dhanush Aravind'],
  ['Role', 'Applied AI Developer & Data Engineer'],
  ['Location', 'Dublin, Ireland'],
  ['Education', 'MSc Data Analytics, DCU'],
  ['Languages', 'Python, SQL, TypeScript'],
  ['AI', 'LangGraph, RAG, MCP'],
  ['Data', 'PySpark, Databricks, PostgreSQL'],
  ['Cloud', 'Azure, AWS'],
  ['Tools', 'FastAPI, Docker, Power BI'],
];
const contact = [
  ['Email', 'dhanusharavind.a.997@gmail.com'],
  ['LinkedIn', 'in/dhanush-aravind'],
  ['Portfolio', 'portlyfolio.site/dhanusharavinda'],
];

export function profileCard(stats, mobile = false) {
  const w = mobile ? 524 : 960;
  const x = mobile ? 22 : 416, right = w - (mobile ? 22 : 32);
  const elements = [avatar(mobile)];
  let y = mobile ? 355 : 46;

  function heading(title, note = '', color = lavender) {
    const start = x + title.length * 11 + 12;
    const end = right - (note ? note.length * 9.3 + 16 : 0);
    elements.push(text(x, y, title, color, 18, 'start', true),
      rect(start, y - 6, end - start, 1, line));
    if (note) elements.push(text(right, y, note, color === mint ? mint : muted, 15, 'end'));
    y += 28;
  }
  function field(label, value, left = x, end = right) {
    const size = mobile ? 17 : 16;
    const start = left + 14 + (label.length + 1) * size * 0.61 + 8;
    const width = Math.round(String(value).length * size * 0.59);
    const stop = end - width - 9;
    elements.push(text(left, y, '·', muted, size), text(left + 14, y, label + ':', ink, size, 'start', true));
    if (stop > start) elements.push(`<path d="M${Math.round(start)} ${y-3} H${Math.round(stop)}" stroke="${line}" stroke-width="2" stroke-dasharray="2 6"/>`);
    elements.push(text(end, y, value, blue, size, 'end', false, width));
  }
  function list(fields) {
    for (const [label, value] of fields) {
      field(label, value);
      y += mobile ? 26 : 23;
    }
    y += 7;
  }

  heading('dhanush@github', '● Open to work', mint);
  list(bio);
  heading('Contact');
  list(contact);
  heading('GitHub Stats', '@dhanusharavinda');
  const unit = Math.floor((right - x) / 3);
  field('Repos', stats.repos, x, x + unit - 25);
  field('Stars', stats.stars, x + unit - 8, x + 2 * unit - 34);
  field('Followers', stats.followers, x + 2 * unit - 17, right);
  y += mobile ? 26 : 23;
  field('Contributions', `${stats.year.toLocaleString('en-US')} in 365 days`);
  const palette = ['#585b70', '#f38ba8', '#a6e3a1', '#f9e2af', blue, lavender, mint, '#bac2de'];
  palette.forEach((c, i) => elements.push(rect(x + 14 + i * 24, y + 18, 24, 13, c)));
  return svg('Dhanush Aravind | Applied AI Developer & Data Engineer in Dublin', w, y + 60, elements);
}

export function contributionCard(stats, mobile = false) {
  const { month, counts, length, peak, bestDay, total, active, longest, average } = stats;
  const w = mobile ? 524 : 960;
  const pad = mobile ? 22 : 32;
  const right = w - pad;
  const elements = [
    `<defs>
<pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse">
  ${rect(0, 0, 2.5, 2.5, lavender)}
</pattern>
<pattern id="mesh" width="4" height="4" patternUnits="userSpaceOnUse">
  ${rect(0, 0, 4, 4, '#685785')}${rect(0, 0, 2, 2, lavender)}${rect(2, 2, 2, 2, lavender)}
</pattern>
</defs>`,
    text(pad, 43, 'Contribution Graph', lavender, mobile ? 20 : 19, 'start', true),
    text(right, 43, (mobile ? '' : 'daily · ') + month, muted, mobile ? 16 : 14, 'end'),
  ];
  const metrics = [
    [total, mobile ? 'Total' : 'This month'],
    [peak, mobile || !bestDay ? 'Best day' : `Best day (${month.slice(0, 3)} ${bestDay})`],
    [average, mobile ? 'Avg/day' : 'Daily average'],
    [active, mobile ? 'Active' : 'Active days'],
    [longest + 'd', mobile ? 'Longest' : 'Longest streak'],
  ];
  metrics.forEach(([value, name], i) => {
    const x = pad + Math.floor(i * (w - pad * 2) / 5);
    const offset = mobile ? 12 : 18;
    elements.push(rect(x, 68, mobile ? 5 : 8, 44, 'url(#dots)'),
      text(x + offset, 90, value, ink, mobile ? 26 : 29),
      text(x + offset, 111, name, ink, 14));
  });

  const baseY = mobile ? 300 : 323;
  const left = pad + 32, step = (right - left) / length;
  const top = 178, plotH = baseY - top;
  const scale = 10 ** Math.floor(Math.log10(Math.max(1, peak)));
  const ceiling = Math.max(2, Math.ceil(peak / scale) * scale);
  for (const tick of [0, Math.ceil(ceiling / 2), ceiling]) {
    const y = Math.round(baseY - plotH * tick / ceiling);
    elements.push(text(left - 10, y + 5, tick, muted, 13, 'end'),
      `<path d="M${left} ${y} H${right}" stroke="${tick ? '#38394e' : '#797d9a'}" stroke-width="${tick ? 1 : 2}"${tick ? ' stroke-dasharray="3 5"' : ''}/>`);
  }

  for (let d = 1; d <= length; d++) {
    const n = counts[d - 1] || 0;
    const x = Math.round(left + (d - 0.5) * step);
    const barW = Math.round(step * 0.72);
    const barH = n ? Math.max(3, Math.round(plotH * n / ceiling)) : 0;
    const y = baseY - barH - 2;
    const today = d === counts.length;
    const best = d === bestDay;
    if (n) {
      const color = today ? mint : best ? lavender : n >= peak / 3 ? 'url(#mesh)' : 'url(#dots)';
      elements.push(rect(x - barW / 2, y, barW, barH, color));
    } else {
      elements.push(rect(x - 1.5, baseY - 5, 3, 3, d > counts.length ? '#484b64' : '#7b7f9e'));
    }
    if (best && !today) elements.push(text(x, y - 9, peak, lavender, 15, 'middle', true));
    if (today) {
      const label = best ? `Today · ${peak}` : 'Today';
      const labelX = Math.min(right - label.length * 4.5, Math.max(left + label.length * 4.5, x));
      // Keep the label above adjacent tall bars and any peak annotation.
      let topY = y;
      for (let i = 1; i < d; i++) {
        const distance = Math.abs(labelX - (left + (i - 0.5) * step));
        if (distance > label.length * 4.5 + Math.max(12, step / 2)) continue;
        const neighbor = baseY - Math.round(plotH * counts[i - 1] / ceiling);
        topY = Math.min(topY, neighbor - (i === bestDay ? 13 : 0));
      }
      elements.push(text(labelX, topY - 21, label, mint, 14, 'middle', true),
        `<path d="M${x-5} ${topY-14} h10 l-5 7z" fill="${mint}"/>`);
      if (topY < y - 8) elements.push(`<path d="M${x} ${topY-5} V${y-3}" stroke="${mint}" stroke-dasharray="2 4"/>`);
    }
    const tick = d === 1 || d === length || (d % 5 === 0 && length - d >= 3);
    if (today || (tick && Math.abs(counts.length - d) > (mobile ? 1 : 0))) {
      elements.push(text(x, baseY + 23, d, today ? mint : muted, 14, 'middle', today));
    }
  }
  return svg(`${month}: ${total} contributions over ${active} active days`, w, baseY + 48, elements);
}
