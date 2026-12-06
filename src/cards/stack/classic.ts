import type { Config } from '../../config.ts';
import { icon } from '../../render/icons.ts';
import {
  CAPS, CONTENT_TOP, PAD, SMALL, WIDTH, card, fadeIn, headerText, markedText, pageOffsets, scrolling, textWidth, truncate, wrapMarked, type Theme,
} from '../../render/classic.ts';
import { esc, unmarked } from '../../text.ts';

const VISIBLE = 2; // rows of 2 columns (4 groups in view)
const ROW = 68;
const TOP = CONTENT_TOP - 2;
const COL = (WIDTH - 2 * PAD) / 2;

export function renderStack(theme: Theme, config: Config): string {
  const { title, groups } = config.cards.stack;
  const header = title ? headerText(title, PAD) : '';
  const entries = Object.entries(groups);

  if (!entries.length) {
    return card({
      title: title ?? 'Tech stack',
      desc: 'No stack configured yet.',
      theme,
      config,
      body: header + `<text x="${PAD}" y="${CONTENT_TOP + 14}" class="label muted">No stack configured yet</text>`,
    });
  }

  const colWidth = COL - 12;
  const cells = entries.map(([group, tools], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const lines = wrapMarked(tools, (line) => textWidth(line, SMALL) <= colWidth).slice(0, 2);
    return fadeIn(
      PAD + col * COL,
      TOP + row * ROW,
      i,
      icon('terminal', 0, -1, 12) +
        `<text x="16" y="9" class="col" fill="${theme.emphasis}">${esc(truncate(group.toUpperCase(), colWidth - 16, CAPS))}</text>` +
        lines
          .map((line, l) => `<text y="${26 + l * 16}" class="small secondary">${markedText(line, colWidth, SMALL, theme.emphasis)}</text>`)
          .join(''),
      config,
      70,
    );
  });

  const totalRows = Math.ceil(entries.length / 2);
  const scrolls = totalRows > VISIBLE && config.look.animations;
  const css = scrolls ? scrolling('stscroll', pageOffsets(totalRows, VISIBLE, ROW)) : '';
  const view = `<clipPath id="strows"><rect x="0" y="${TOP - 4}" width="${WIDTH}" height="${VISIBLE * ROW}"/></clipPath>`;

  return card({
    title: title ?? 'Tech stack',
    desc: entries.map(([g, t]) => `${g}: ${unmarked(t)}`).join('. '),
    theme,
    config,
    css,
    body: header + view + `<g clip-path="url(#strows)"><g${scrolls ? ' class="stscroll"' : ''}>\n${cells.join('\n')}\n</g></g>`,
  });
}
