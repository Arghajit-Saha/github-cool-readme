// Activity mix as a pinball-style display: each category's share with an animated dot bar.

import type { ActivityModel } from './data.ts';
import { formatNumber } from '../../text.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, frame, path, type Style } from '../../display/dmd.ts';
import { shareBar, slideshow, type Item } from '../../display/slides.ts';
import { fit, titleLine } from '../../display/text.ts';

const BAR = { col: 4, row: 57, cols: COLS - 8, rows: 6 };

export function renderDisplayActivity(m: ActivityModel, title: string | null, style: Style): string {
  const { look } = style;
  const header = titleLine(title, style);
  const periodLabel = m.period === 'year' ? 'LAST 12 MONTHS' : 'ALL TIME';

  if (!m.items.length) {
    return frame({
      title: title ?? 'Activity mix',
      desc: 'No activity yet.',
      ...style,
      css: '',
      body: header + path(style, textCells('NO ACTIVITY YET', 4, 24), look.lit),
    });
  }

  const slides: Item[][] = m.items.map((item, i) => {
    const counter = `${i + 1}/${m.items.length}`;
    const counterCol = COLS - 4 - textWidth(counter);
    return [
      { text: fit(item.label.toUpperCase(), counterCol - 8), col: 4, row: 18 },
      { text: counter, col: counterCol, row: 18, dim: true },
      { text: `${item.percent.toFixed(1)}%`, col: 4, row: 28, scale: 2, shine: true },
      { text: fit(`${formatNumber(item.count)} · ${periodLabel}`, COLS - 8), col: 4, row: 45, dim: true },
    ];
  });
  const show = slideshow('m', slides, { col: 0, row: 16, cols: COLS, rows: 38 }, style, ['push', 'wipe']);
  const bar = shareBar('mbar', m.items.map((item) => item.percent), BAR, show.total, style);

  return frame({
    title: title ?? 'Activity mix',
    desc: `${periodLabel}: ` + m.items.map((item) => `${item.label} ${item.count} (${item.percent.toFixed(1)}%)`).join(', ') + '.',
    ...style,
    css: show.css + bar.css,
    body: `<defs>${show.defs}${bar.defs}</defs>\n${header}\n${show.markup}\n${bar.markup}`,
  });
}
