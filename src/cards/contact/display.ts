// Contact card as a pinball-style display: channels and handles one at a time.

import type { Config } from '../../config.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, frame, path, type Style } from '../../display/dmd.ts';
import { block, fit, titleLine } from '../../display/text.ts';
import { slideshow, type Item } from '../../display/slides.ts';

export function renderDisplayContact(contact: Config['cards']['contact'], style: Style): string {
  const { look } = style;
  const { title, items } = contact;
  const header = titleLine(title, style);
  const entries = Object.entries(items);

  if (!entries.length) {
    return frame({
      title: title ?? 'Contact',
      desc: 'No contact details yet.',
      ...style,
      css: '',
      body: header + path(style, textCells('NO CONTACT DETAILS', 4, 24), look.lit),
    });
  }

  const one = look.lit === look.accent;
  const slides: Item[][] = entries.map(([channel, value], i) => {
    const counter = `${i + 1}/${entries.length}`;
    const counterCol = COLS - 4 - textWidth(counter);
    const valBlock = block(value, one, { shine: true, maxLines: 4 });
    const top = valBlock.rows <= 14 ? 32 : 28;
    return [
      { text: fit(channel.toUpperCase(), counterCol - 8), col: 4, row: 17, dim: true },
      { text: counter, col: counterCol, row: 17, dim: true },
      ...valBlock.items.map((it) => ('text' in it ? { ...it, row: it.row + top } : it)),
    ];
  });
  const show = slideshow('x', slides, { col: 0, row: 15, cols: COLS, rows: 55 }, style, ['type', 'wipe', 'push']);

  return frame({
    title: title ?? 'Contact',
    desc: entries.map(([c, v]) => `${c}: ${v}`).join('. '),
    ...style,
    css: show.css,
    body: `<defs>${show.defs}</defs>\n${header}\n${show.markup}`,
  });
}
