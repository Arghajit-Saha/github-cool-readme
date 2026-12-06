// Competitive programming benchmarks as a pinball-style display: ratings and contest wins.

import type { Config } from '../../config.ts';
import { unmarked } from '../../text.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, frame, path, type Style } from '../../display/dmd.ts';
import { WIDE, block, fit, titleLine } from '../../display/text.ts';
import { slideshow, type Item } from '../../display/slides.ts';

export function renderDisplayBenchmarks(bm: Config['cards']['benchmarks'], style: Style): string {
  const { look } = style;
  const { title, headline, ratings } = bm;
  const header = titleLine(title, style);
  const entries = Object.entries(ratings);

  if (!headline && !entries.length) {
    return frame({
      title: title ?? 'Benchmarks',
      desc: 'No benchmarks configured yet.',
      ...style,
      css: '',
      body: header + path(style, textCells('NO BENCHMARKS YET', 4, 24), look.lit),
    });
  }

  const one = look.lit === look.accent;
  const totalSlides = entries.length + (headline ? 1 : 0);
  const slides: Item[][] = entries.map(([platform, raw], i) => {
    const [score, rank = ''] = raw.split('·').map((s) => s.trim());
    const counter = `${i + 1}/${totalSlides}`;
    const counterCol = COLS - 4 - textWidth(counter);
    const scoreItems = block(score, one, { shine: true, maxLines: 2 }).items.map((it) =>
      'text' in it ? { ...it, row: it.row + 27 } : it,
    );
    const items: Item[] = [
      { text: fit(platform.toUpperCase(), counterCol - 8), col: 4, row: 17, dim: true },
      { text: counter, col: counterCol, row: 17, dim: true },
      ...scoreItems,
    ];
    if (rank) items.push({ text: fit(rank.toUpperCase(), WIDE), col: 4, row: 47, accent: true });
    return items;
  });

  if (headline) {
    const counter = `${totalSlides}/${totalSlides}`;
    const counterCol = COLS - 4 - textWidth(counter);
    const headBlock = block(headline, one, { shine: true, maxLines: 4 });
    const top = headBlock.rows <= 14 ? 32 : 28;
    slides.push([
      { text: fit('HIGHLIGHTS', counterCol - 8), col: 4, row: 17, dim: true },
      { text: counter, col: counterCol, row: 17, dim: true },
      ...headBlock.items.map((it) => ('text' in it ? { ...it, row: it.row + top } : it)),
    ]);
  }

  const show = slideshow('n', slides, { col: 0, row: 15, cols: COLS, rows: 55 }, style, ['push', 'wipe', 'flash']);

  return frame({
    title: title ?? 'Benchmarks',
    desc: [headline && unmarked(headline), ...entries.map(([p, r]) => `${p}: ${unmarked(r)}`)].filter(Boolean).join('. '),
    ...style,
    css: show.css,
    body: `<defs>${show.defs}</defs>\n${header}\n${show.markup}`,
  });
}
