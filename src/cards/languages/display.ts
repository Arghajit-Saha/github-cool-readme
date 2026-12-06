// Languages as a pinball-style display: one language at a time, one bar that grows and shrinks.

import type { LanguageItem } from './data.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, frame, path, type Style } from '../../display/dmd.ts';
import { shareBar, slideshow, type Item } from '../../display/slides.ts';
import { fit, titleLine } from '../../display/text.ts';

const BAR = { col: 4, row: 54, cols: COLS - 8, rows: 6 };

export function renderDisplayLanguages(items: LanguageItem[], title: string | null, style: Style): string {
  const { look } = style;
  const header = titleLine(title, style);
  if (!items.length) {
    return frame({
      title: title ?? 'Languages', desc: 'No language data.', ...style, css: '',
      body: header + path(style, textCells('NO DATA YET', 4, 24), look.lit),
    });
  }

  const slides: Item[][] = items.map((l, i) => {
    const counter = `${i + 1}/${items.length}`;
    const counterCol = COLS - 4 - textWidth(counter);
    return [
      { text: fit(l.name.toUpperCase(), counterCol - 8), col: 4, row: 21 },
      { text: counter, col: counterCol, row: 21, dim: true },
      { text: `${l.percent.toFixed(1)}%`, col: 4, row: 32, scale: 2, shine: true },
    ];
  });
  const show = slideshow('l', slides, { col: 0, row: 18, cols: COLS, rows: 31 }, style, ['push', 'wipe']);

  // One bar for all languages: it grows or shrinks to each language's share, a dot at a time.
  const bar = shareBar('lbar', items.map((l) => l.percent), BAR, show.total, style);

  return frame({
    title: title ?? 'Most used languages',
    desc: items.map((l) => `${l.name} ${l.percent.toFixed(1)}%`).join(', '),
    ...style,
    css: show.css + bar.css,
    body: `<defs>${show.defs}${bar.defs}</defs>\n${header}\n${show.markup}\n${bar.markup}`,
  });
}
