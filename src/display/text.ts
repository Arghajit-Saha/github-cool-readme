// Text on a display: cut to fit, wrapped blocks with *marked* accents, and the card's title.

import { marked } from '../text.ts';
import { textCells, textWidth } from './font.ts';
import { COLS, TITLE_ROW, path, type Style } from './dmd.ts';
import type { Item } from './slides.ts';

export const WIDE = COLS - 8; // dot columns for text
const LINE = 10; // rows from one line of text to the next
const AREA = { top: 13, bottom: 67 }; // under the title line; each slide is centred in it
const MAX_LINES = 5;

/** Text cut to fit `cols` cells of the dot font. */
export function fit(text: string, cols: number): string {
  let out = text;
  while (out.length > 1 && textWidth(out) > cols) out = out.slice(0, -1);
  return out;
}

/** A card title on the title line, in the dim colour. */
export function titleLine(title: string | null, style: Style): string {
  const { look } = style;
  return title ? path(style, textCells(fit(title.toUpperCase(), COLS - 8), 4, TITLE_ROW), look.lit, `fill-opacity="${look.dim}"`) : '';
}

/** Words in lines that fit `cols` dot columns; a word too long for a line is cut. */
export function wrap(text: string, cols: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (textWidth(next) <= cols) line = next;
    else {
      if (line) lines.push(line);
      line = fit(word, cols);
    }
  }
  if (line) lines.push(line);
  return lines;
}

function runs(line: string, marks: boolean[], row: number, scale: number, opts: { dim?: boolean; shine?: boolean }, oneColour: boolean): Item[] {
  const any = marks.some(Boolean);
  const items: Item[] = [];
  for (let start = 0; start < line.length; ) {
    let end = start + 1;
    while (end < line.length && marks[end] === marks[start]) end++;
    const text = line.slice(start, end);
    const col = 4 + (start ? textWidth(`${line.slice(0, start)}I`) - textWidth('I') : 0) * scale;
    const dim = opts.dim || (any && oneColour && !marks[start]);
    if (text.trim()) items.push({ text, col, row, scale, ...opts, dim, accent: marks[start] });
    start = end;
  }
  return items;
}

/** Text as large as fits: twice the size on one line, or wrapped at the normal size; rows from 0. */
export function block(text: string, oneColour: boolean, opts: { dim?: boolean; shine?: boolean; maxLines?: number } = {}): { items: Item[]; rows: number } {
  const { maxLines = MAX_LINES, ...rest } = opts;
  const chars: { ch: string; mark: boolean }[] = [];
  for (const part of marked(text.trim().replace(/\s+/g, ' '))) for (const ch of part.text.toUpperCase()) chars.push({ ch, mark: part.mark });
  const upper = chars.map((c) => c.ch).join('');
  if (textWidth(upper) * 2 <= WIDE) return { items: runs(upper, chars.map((c) => c.mark), 0, 2, rest, oneColour), rows: 14 };
  const lines = wrap(upper, WIDE).slice(0, maxLines);
  let from = 0;
  const items = lines.flatMap((line, i) => {
    const at = upper.indexOf(line, from);
    if (at >= 0) from = at + line.length;
    const marks = at >= 0 ? chars.slice(at, at + line.length).map((c) => c.mark) : line.split('').map(() => false);
    return runs(line, marks, i * LINE, 1, rest, oneColour);
  });
  return { items, rows: lines.length * LINE - 3 };
}

/** Blocks one under the other, the whole centred in the display area. */
export function centred(...blocks: { items: Item[]; rows: number }[]): Item[] {
  const gap = 5;
  const height = blocks.reduce((h, b) => h + b.rows, 0) + gap * (blocks.length - 1);
  let row = Math.round(AREA.top + (AREA.bottom - AREA.top - height) / 2);
  const out: Item[] = [];
  for (const b of blocks) {
    for (const item of b.items) if ('text' in item) out.push({ ...item, row: item.row + row });
    row += b.rows + gap;
  }
  return out;
}
