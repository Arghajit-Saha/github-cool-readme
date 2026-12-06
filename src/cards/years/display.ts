// Yearly activity as a pinball-style display: bars per year on the left, key facts on the right.

import type { YearsModel } from './data.ts';
import { formatNumber } from '../../text.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, H, PITCH, W, frame, keyframes, path, type Cell, type Style } from '../../display/dmd.ts';
import { fit, titleLine } from '../../display/text.ts';
import { slideshow, spotlightEdgeFrames, type Item } from '../../display/slides.ts';

const BASE = 58;
const MAX_ROWS = 43;
const LABEL_ROW = 61;

const FILL_START = 0.2;
const STAGGER = 0.07;
const FILL = (rows: number) => 0.15 + (0.45 * rows) / MAX_ROWS;
const OVER = 3;
const PEAK_UP = 0.12;
const PEAK_HOLD = 0.35;
const PEAK_DOWN = 0.3;
const DIMMED = 0.3;

export function renderDisplayYears(m: YearsModel, title: string | null, style: Style): string {
  const { look } = style;
  const header = titleLine(title, style);
  const max = Math.max(0, ...m.items.map((y) => y.total));

  if (!max || !m.best || !m.latest) {
    return frame({
      title: title ?? 'Yearly activity',
      desc: 'No contributions yet.',
      ...style,
      css: '',
      body: header + path(style, textCells('NO ACTIVITY YET', 4, 32), look.lit),
    });
  }

  const n = m.items.length;
  const slot = Math.min(14, Math.floor(84 / n));
  const barCols = Math.max(6, slot - 4);
  const statsCol = 4 + n * slot + 8;
  const statsBox = { col: statsCol, row: 12, cols: COLS - 4 - statsCol, rows: 46 };
  const leftOf = (k: number) => Math.round(4 + k * slot + slot / 2 - barCols / 2);
  const spanOf = (bars: number[]): [number, number] => [leftOf(Math.min(...bars)), leftOf(Math.max(...bars)) + barCols];

  const bestIdx = m.items.indexOf(m.best);
  const allBars = m.items.map((_, i) => i);
  const slides: { label: string; value: string; detail: string; bars: number[] }[] = [
    { label: 'BEST YEAR', value: m.best.year, detail: formatNumber(m.best.total), bars: [bestIdx] },
    { label: 'LATEST', value: formatNumber(m.latest.total), detail: m.latest.year, bars: [n - 1] },
    { label: 'ALL TIME', value: formatNumber(m.totalAllTime), detail: `${n} ${n === 1 ? 'YEAR' : 'YEARS'}`, bars: allBars },
    { label: 'AVG / YEAR', value: formatNumber(m.average), detail: 'PER YEAR', bars: allBars },
  ];
  const items: Item[][] = slides.map((s) => [
    { text: s.label, col: statsBox.col, row: 16, dim: true },
    { text: fit(s.value, statsBox.cols), col: statsBox.col, row: 26, scale: 2, shine: true },
    { text: fit(s.detail, statsBox.cols), col: statsBox.col, row: 44, dim: true },
  ]);

  const rowsOf = m.items.map((y) => (y.total ? Math.max(1, Math.round((y.total / max) * MAX_ROWS)) : 0));
  const filled = m.items.map((_, k) => FILL_START + k * STAGGER + FILL(rowsOf[k]));
  const factsAt = Math.max(...filled);
  const entry = factsAt + PEAK_UP + PEAK_HOLD + PEAK_DOWN;
  const show = slideshow('y', items, statsBox, style, ['type', 'push', 'wipe', 'flash'], factsAt);
  const loop = show.total;

  let css = show.css;
  let defs = show.defs;
  const bars: string[] = [];
  const peaks: string[] = [];
  const labels: Cell[] = [];

  m.items.forEach((y, k) => {
    const center = 4 + k * slot + slot / 2;
    const left = leftOf(k);
    const label = y.year.slice(-2);
    labels.push(...textCells(label, Math.round(center - textWidth(label) / 2), LABEL_ROW));
    const rows = rowsOf[k];
    if (!rows) return;

    const cells: Cell[] = [];
    for (let r = BASE - rows; r < BASE; r++) for (let c = 0; c < barCols; c++) cells.push([left + c, r]);
    const start = FILL_START + k * STAGGER;
    const end = filled[k];

    defs += `<mask id="yf${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">` +
      `<rect class="yf${k}" x="${left * PITCH}" y="${(BASE - rows) * PITCH}" width="${barCols * PITCH}" height="${rows * PITCH}" fill="#fff"/></mask>`;
    css += `\n  .yf${k} { transform-box: fill-box; transform-origin: bottom; animation: yf${k} ${entry}s both; }` + keyframes(`yf${k}`, entry, [
      { t: 0, css: 'transform: scaleY(0);' },
      { t: start, css: 'transform: scaleY(0);', ease: `steps(${rows})` },
      { t: end, css: 'transform: scaleY(1);' },
      { t: entry, css: 'transform: scaleY(1);' },
    ]);

    const peak: Cell[] = [];
    for (let c = 0; c < barCols; c++) peak.push([left + c, BASE - rows - 1 - OVER]);
    const posY = (r: number) => `transform: translateY(${r * PITCH}px);`;
    css += `\n  .yp${k} { animation: yp${k} ${entry}s both; }` + keyframes(`yp${k}`, entry, [
      { t: 0, css: `opacity: 0; ${posY(rows + OVER)}` },
      { t: start - 0.001, css: `opacity: 0; ${posY(rows + OVER)}` },
      { t: start, css: `opacity: 1; ${posY(rows + OVER)}`, ease: `steps(${rows})` },
      { t: end, css: `opacity: 1; ${posY(OVER)}`, ease: `steps(${OVER})` },
      { t: end + PEAK_UP, css: `opacity: 1; ${posY(0)}` },
      { t: end + PEAK_UP + PEAK_HOLD, css: `opacity: 1; ${posY(0)}`, ease: `steps(${OVER})` },
      { t: end + PEAK_UP + PEAK_HOLD + PEAK_DOWN, css: `opacity: 1; ${posY(OVER)}` },
      { t: end + PEAK_UP + PEAK_HOLD + PEAK_DOWN + 0.001, css: `opacity: 0; ${posY(OVER)}` },
      { t: entry, css: `opacity: 0; ${posY(OVER)}` },
    ]);

    const barColor = look.series ? look.series[k % look.series.length] : look.accent;
    bars.push(`<g mask="url(#yf${k})">${path(style, cells, barColor)}</g>`);
    peaks.push(path(style, peak, barColor, `class="yp${k}" opacity="0"`));
  });

  const spans = slides.map((sl) => spanOf(sl.bars));
  defs += `<mask id="ylight" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">` +
    `<rect class="yl0" x="0" y="0" width="${W}" height="${H}" fill="#fff"/>` +
    `<rect class="yl1" x="0" y="0" width="${W}" height="${H}" fill="#000" transform="translate(${W} 0)"/></mask>`;
  for (const edge of [0, 1] as const) {
    css += `\n  .yl${edge} { animation: yl${edge} ${loop}s ${factsAt}s infinite; }` + keyframes(`yl${edge}`, loop, spotlightEdgeFrames(spans, edge));
  }
  css += `\n  .yfacts { animation: yfacts 0.001s ${factsAt}s both; }\n  @keyframes yfacts { from { opacity: 0; } to { opacity: 1; } }`;

  return frame({
    title: title ?? 'Yearly activity',
    desc:
      `Contributions per year (${formatNumber(m.totalAllTime)} all time): ` +
      m.items.map((y) => `${y.year} ${y.total}`).join(', ') +
      `. Best year: ${m.best.year} (${m.best.total}).`,
    ...style,
    css,
    body:
      `<defs>${defs}</defs>\n${header}\n<g opacity="${DIMMED}">${bars.join('')}</g>\n` +
      `<g mask="url(#ylight)">${bars.join('')}</g>\n${peaks.join('')}\n` +
      `${path(style, labels, look.lit, `fill-opacity="${look.dim}"`)}\n<g class="yfacts">${show.markup}</g>`,
  });
}
