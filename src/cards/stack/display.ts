// Tech stack as a pinball-style display: one category at a time.

import type { Config } from '../../config.ts';
import { unmarked } from '../../text.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, frame, path, type Style } from '../../display/dmd.ts';
import { block, fit, titleLine } from '../../display/text.ts';
import { slideshow, type Item } from '../../display/slides.ts';

export function renderDisplayStack(stack: Config['cards']['stack'], style: Style): string {
  const { look } = style;
  const { title, groups } = stack;
  const header = titleLine(title, style);
  const entries = Object.entries(groups);

  if (!entries.length) {
    return frame({
      title: title ?? 'Tech stack',
      desc: 'No stack configured yet.',
      ...style,
      css: '',
      body: header + path(style, textCells('NO STACK YET', 4, 24), look.lit),
    });
  }

  const one = look.lit === look.accent;
  const slides: Item[][] = entries.map(([group, tools], i) => {
    const counter = `${i + 1}/${entries.length}`;
    const counterCol = COLS - 4 - textWidth(counter);
    const body = block(tools, one, { maxLines: 4 });
    const top = body.rows <= 14 ? 32 : 28;
    const toolItems = body.items.map((it) => ('text' in it ? { ...it, row: it.row + top } : it));
    return [
      { text: fit(group.toUpperCase(), counterCol - 8), col: 4, row: 17, shine: true, accent: true },
      { text: counter, col: counterCol, row: 17, dim: true },
      ...toolItems,
    ];
  });
  const show = slideshow('k', slides, { col: 0, row: 15, cols: COLS, rows: 55 }, style, ['push', 'type', 'wipe']);

  return frame({
    title: title ?? 'Tech stack',
    desc: entries.map(([g, t]) => `${g}: ${unmarked(t)}`).join('. '),
    ...style,
    css: show.css,
    body: `<defs>${show.defs}</defs>\n${header}\n${show.markup}`,
  });
}
