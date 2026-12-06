// About as a pinball-style display: your headline, lines and facts typed out one at a time. Words
// marked *like this* are in the accent colour; on a one-colour display, where the text is that
// colour already, they're at full brightness and the rest of their text dimmed.

import type { Config } from '../../config.ts';
import { unmarked } from '../../text.ts';
import { COLS, frame, type Style } from '../../display/dmd.ts';
import { WIDE, block, centred, fit, titleLine, wrap } from '../../display/text.ts';
import { slideshow, type Item } from '../../display/slides.ts';

export { wrap };

export function renderDisplayAbout(about: Config['cards']['about'], style: Style): string {
  const { look } = style;
  const { title, headline, lines, facts } = about;
  const header = titleLine(title, style);
  const entries = Object.entries(facts);

  const one = look.lit === look.accent;
  const slides: Item[][] = [];
  if (headline) slides.push(centred(block(headline, one, { shine: true })));
  for (const line of lines) slides.push(centred(block(line, one)));
  for (const [label, text] of entries) {
    slides.push(centred({ items: [{ text: fit(label.toUpperCase(), WIDE), col: 4, row: 0, dim: true }], rows: 7 }, block(text, one)));
  }
  if (!slides.length) slides.push(centred(block('Nothing here yet', one)));
  const show = slideshow('b', slides, { col: 0, row: 15, cols: COLS, rows: 56 }, style, ['type', 'wipe']);

  return frame({
    title: title ?? 'About',
    desc: [headline, ...lines, ...entries.map(([label, text]) => `${label}: ${text}`)].filter(Boolean).map((t) => unmarked(t!)).join(' ') || 'Nothing here yet.',
    ...style,
    css: show.css,
    body: `<defs>${show.defs}</defs>\n${header}\n${show.markup}`,
  });
}
