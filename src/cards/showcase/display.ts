// Showcase card as a pinball-style display: featured projects one at a time.

import type { ShowcaseItem } from './data.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, frame, path, type Style } from '../../display/dmd.ts';
import { WIDE, fit, titleLine, wrap } from '../../display/text.ts';
import { slideshow, type Item } from '../../display/slides.ts';
import { formatCompact } from '../../text.ts';

export function renderDisplayShowcase(items: ShowcaseItem[], title: string | null, style: Style): string {
  const { look } = style;
  const header = titleLine(title, style);

  if (!items.length) {
    return frame({
      title: title ?? 'Selected work',
      desc: 'No featured repositories yet.',
      ...style,
      css: '',
      body: header + path(style, textCells('NO FEATURED REPOS', 4, 24), look.lit),
    });
  }

  const slides: Item[][] = items.map((item, i) => {
    const counter = `${i + 1}/${items.length}`;
    const counterCol = COLS - 4 - textWidth(counter);
    const meta = [item.stars && item.stars > 0 ? `*${formatCompact(item.stars).toUpperCase()}` : '', item.tags.toUpperCase()]
      .filter(Boolean)
      .join(' · ');
    const descLines = item.desc ? wrap(item.desc.toUpperCase(), WIDE).slice(0, 2) : [];
    const out: Item[] = [
      { text: fit(item.name.toUpperCase(), counterCol - 8), col: 4, row: 17, shine: true },
      { text: counter, col: counterCol, row: 17, dim: true },
    ];
    if (meta) out.push({ text: fit(meta, WIDE), col: 4, row: 28, accent: true });
    descLines.forEach((line, idx) => {
      out.push({ text: line, col: 4, row: (meta ? 40 : 30) + idx * 10, dim: true });
    });
    return out;
  });

  const show = slideshow('f', slides, { col: 0, row: 15, cols: COLS, rows: 55 }, style, ['push', 'type', 'wipe']);

  return frame({
    title: title ?? 'Selected work',
    desc: items.map((i) => `${i.name}${i.tags ? ` (${i.tags})` : ''}${i.desc ? `: ${i.desc}` : ''}`).join('. '),
    ...style,
    css: show.css,
    body: `<defs>${show.defs}</defs>\n${header}\n${show.markup}`,
  });
}
