import type { Config } from '../../config.ts';
import type { ActivityKey, ActivityModel } from './data.ts';
import { icon, type IconName } from '../../render/icons.ts';
import { CONTENT_TOP, PAD, WIDTH, card, fadeIn, headerText, type Theme } from '../../render/classic.ts';
import { esc, formatNumber } from '../../text.ts';

const BAR_Y = CONTENT_TOP + 2;
const BAR_H = 10;
const GAP = 2;
const LEGEND_TOP = BAR_Y + BAR_H + 28;
const LEGEND_ROW = 50;

const ICONS: Record<ActivityKey, IconName> = {
  commits: 'git-commit',
  pullRequests: 'git-pull-request',
  reviews: 'code-review',
  issues: 'issue-opened',
};

const pct = (p: number) => `${p > 0 && p < 0.1 ? '<0.1' : p.toFixed(1)}%`;

function colorOf(key: ActivityKey, theme: Theme): string {
  switch (key) {
    case 'commits': return theme.accent;
    case 'pullRequests': return theme.highlight;
    case 'reviews': return theme.heat[1];
    case 'issues': return theme.secondary;
  }
}

export function renderActivity(m: ActivityModel, theme: Theme, config: Config): string {
  const title = config.cards.activity.title;
  const periodLabel = m.period === 'year' ? 'Last 12 months' : 'All time';
  const header = (title ? headerText(title, PAD) : '') + headerText(periodLabel, WIDTH - PAD, 'end');
  const barWidth = WIDTH - 2 * PAD;

  if (!m.items.length) {
    return card({
      title: title ?? 'Activity mix',
      desc: 'No activity yet.',
      theme,
      config,
      body: header + `<text x="${PAD}" y="${CONTENT_TOP + 14}" class="label muted">No activity yet</text>`,
    });
  }

  const nonzero = m.items.filter((item) => item.count > 0);
  const usable = barWidth - GAP * Math.max(0, nonzero.length - 1);
  let x = PAD;
  const segments = nonzero
    .map((item) => {
      const w = Math.max(0, (item.percent / 100) * usable);
      const rect = `<rect x="${x.toFixed(2)}" y="${BAR_Y}" width="${w.toFixed(2)}" height="${BAR_H}" fill="${colorOf(item.key, theme)}"/>`;
      x += w + GAP;
      return rect;
    })
    .join('');

  const bar = `
<mask id="actbar"><rect class="grow" x="${PAD}" y="${BAR_Y}" width="${barWidth}" height="${BAR_H}" rx="${BAR_H / 2}" fill="#fff"/></mask>
<g mask="url(#actbar)">${segments}</g>`;

  const colWidth = barWidth / 2;
  const legend = m.items
    .map((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      return fadeIn(
        PAD + col * colWidth,
        LEGEND_TOP + row * LEGEND_ROW,
        i,
        `<circle cx="5" cy="8" r="5" fill="${colorOf(item.key, theme)}"/>` +
          `<text x="16" y="13" class="label" style="font-weight: 600;">${esc(item.label)}</text>` +
          icon(ICONS[item.key], 16, 19, 14) +
          `<text x="34" y="30" class="small secondary">${pct(item.percent)} · ${formatNumber(item.count)}</text>`,
        config,
        70,
      );
    })
    .join('\n');

  return card({
    title: title ?? 'Activity mix',
    desc: `${periodLabel}: ` + m.items.map((item) => `${item.label} ${item.count} (${pct(item.percent)})`).join(', ') + '.',
    theme,
    config,
    body: header + bar + '\n' + legend,
  });
}
