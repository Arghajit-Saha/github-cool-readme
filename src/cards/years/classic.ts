import type { Config } from '../../config.ts';
import type { YearsModel } from './data.ts';
import { CONTENT_TOP, PAD, SMALL, WIDTH, card, fadeIn, headerText, roundedBar, truncate, type Theme } from '../../render/classic.ts';
import { esc, formatNumber } from '../../text.ts';

const BASELINE = 166;
const MAX_BAR = 112;
const LABEL_Y = 184;
const BARS_WIDTH = 220;
const STATS_X = PAD + BARS_WIDTH + 18;
const STAT_ROW = 46;
const STAT_TOP = Math.round((2 * BASELINE - MAX_BAR) / 2 - (2 + 2 * STAT_ROW + 34) / 2);

export function renderYears(m: YearsModel, theme: Theme, config: Config): string {
  const title = config.cards.years.title;
  const header = title ? headerText(title, PAD) : '';
  const max = Math.max(0, ...m.items.map((y) => y.total));

  if (!max || !m.best || !m.latest) {
    return card({
      title: title ?? 'Yearly activity',
      desc: 'No contributions yet.',
      theme,
      config,
      body: header + `<text x="${PAD}" y="${CONTENT_TOP + 14}" class="label muted">No contributions yet</text>`,
    });
  }

  const shade = (count: number) => theme.heat[Math.min(3, Math.ceil((count / max) * 4) - 1)];
  const slot = BARS_WIDTH / m.items.length;
  const barWidth = Math.min(22, Math.floor(slot * 0.6));
  const animate = config.look.animations;
  const bars = m.items
    .map((y, i) => {
      const x = PAD + i * slot + (slot - barWidth) / 2;
      const cx = x + barWidth / 2;
      const height = y.total ? Math.max(2, (y.total / max) * MAX_BAR) : 0;
      const delay = animate ? ` style="animation-delay: ${200 + i * 60}ms"` : '';
      return (
        (height ? `<path class="rise"${delay} d="${roundedBar(x, BASELINE, height, barWidth)}" fill="${shade(y.total)}"/>` : '') +
        `<text x="${cx}" y="${LABEL_Y}" text-anchor="middle" class="small secondary">${esc(y.short)}</text>`
      );
    })
    .join('\n');

  const width = WIDTH - PAD - STATS_X;
  const stats = [
    { value: m.best.year, label: `Best year · ${formatNumber(m.best.total)}` },
    { value: formatNumber(m.latest.total), label: `${m.latest.year} · latest` },
    { value: formatNumber(m.totalAllTime), label: 'All time' },
  ]
    .map((t, i) =>
      fadeIn(
        STATS_X,
        STAT_TOP + i * STAT_ROW,
        i + 3,
        `<text y="11" class="small secondary">${esc(truncate(t.label, width, SMALL))}</text>` +
          `<text y="34" style="font-size: 20px; font-weight: 700;">${esc(truncate(t.value, width, 20))}</text>`,
        config,
      ),
    )
    .join('\n');

  const css = animate
    ? `\n  .rise { transform-box: fill-box; transform-origin: bottom; animation: rise 0.7s cubic-bezier(.2,.7,.2,1) both; }` +
      `\n  @keyframes rise { from { transform: scaleY(0); } }`
    : '';

  return card({
    title: title ?? 'Yearly activity',
    desc:
      `Contributions per year (${formatNumber(m.totalAllTime)} all time): ` +
      m.items.map((y) => `${y.year} ${y.total}`).join(', ') +
      `. Best year: ${m.best.year} (${m.best.total}).`,
    theme,
    config,
    css,
    body:
      header +
      `\n<line x1="${PAD}" y1="${BASELINE + 0.5}" x2="${PAD + BARS_WIDTH}" y2="${BASELINE + 0.5}" stroke="${theme.track}"/>\n` +
      bars +
      '\n' +
      stats,
  });
}
