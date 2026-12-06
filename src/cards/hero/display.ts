// Hero card as a pinball-style display: name, affiliation and cycling focus roles.

import type { HeroModel } from './data.ts';
import { unmarked } from '../../text.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, frame, path, type Style } from '../../display/dmd.ts';
import { WIDE, block, fit, titleLine, wrap } from '../../display/text.ts';
import { slideshow, type Item } from '../../display/slides.ts';

export function renderDisplayHero(m: HeroModel, title: string | null, style: Style): string {
  const { look } = style;
  const header = titleLine(title ?? m.handle, style);
  const one = look.lit === look.accent;

  const plainName = unmarked(m.name).trim().toUpperCase();
  const big = textWidth(plainName) * 2 <= WIDE;
  const nameBlock = block(m.name, one, { maxLines: 2 });
  const nameCells: string[] = [];
  for (const it of nameBlock.items) {
    if (!('text' in it)) continue;
    const fill = it.accent || look.series ? (look.series?.[0] ?? look.accent) : look.lit;
    nameCells.push(path(style, textCells(it.text, it.col, it.row + 15, it.scale ?? 1), fill));
  }

  const subRow = big ? 33 : 15 + nameBlock.rows + 4;
  const subText = [m.subtitle, m.badge].filter(Boolean).map((s) => unmarked(s!)).join(' · ');
  const subMarkup = subText
    ? path(style, textCells(fit(subText.toUpperCase(), WIDE), 4, subRow), look.lit, `fill-opacity="${look.dim}"`)
    : '';

  const tickerTop = Math.max(41, subRow + 10);
  const roleSlides: Item[][] = (m.roles.length ? m.roles : [m.handle]).map((r) => {
    const lines = wrap(unmarked(r).toUpperCase(), WIDE).slice(0, 2);
    return lines.map((line, idx) => ({
      text: line,
      col: 4,
      row: tickerTop + 3 + idx * 10,
      shine: idx === 0,
      accent: true,
    }));
  });
  const show = slideshow('h', roleSlides, { col: 0, row: tickerTop, cols: COLS, rows: 72 - tickerTop }, style, ['type', 'wipe', 'sparkle']);

  return frame({
    title: title ?? unmarked(m.name),
    desc: [unmarked(m.name), m.handle, m.subtitle, m.badge, ...m.roles.map(unmarked)].filter(Boolean).join(' · '),
    ...style,
    css: show.css,
    body: `<defs>${show.defs}</defs>\n${header}\n${nameCells.join('')}\n${subMarkup}\n${show.markup}`,
  });
}
