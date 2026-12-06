import type { Config } from '../../config.ts';
import { icon } from '../../render/icons.ts';
import {
  CAPS, CONTENT_TOP, PAD, SMALL, WIDTH, card, fadeIn, headerText, markedText, pageOffsets, scrolling, truncate, type Theme,
} from '../../render/classic.ts';
import { esc, unmarked } from '../../text.ts';

const VISIBLE = 2;
const ROW = 56;
const COL = (WIDTH - 2 * PAD) / 2;

export function renderBenchmarks(theme: Theme, config: Config): string {
  const { title, headline, ratings } = config.cards.benchmarks;
  const header = title ? headerText(title, PAD) : '';
  const entries = Object.entries(ratings);

  if (!headline && !entries.length) {
    return card({
      title: title ?? 'Benchmarks',
      desc: 'No benchmarks configured yet.',
      theme,
      config,
      body: header + `<text x="${PAD}" y="${CONTENT_TOP + 14}" class="label muted">No benchmarks configured yet</text>`,
    });
  }

  const room = WIDTH - 2 * PAD;
  const head = headline
    ? fadeIn(
        PAD,
        CONTENT_TOP + 12,
        0,
        icon('trophy', 0, -11, 14) + `<text x="20" class="small">${markedText(headline, room - 20, SMALL, theme.emphasis, true)}</text>`,
        config,
      )
    : '';

  const top = CONTENT_TOP + (headline ? 28 : 0);
  const colWidth = COL - 12;
  const tiles = entries.map(([platform, raw], i) => {
    const [score, rank = ''] = raw.split('·').map((s) => s.trim());
    const col = i % 2;
    const row = Math.floor(i / 2);
    return fadeIn(
      PAD + col * COL,
      top + row * ROW,
      i + 1,
      `<text y="10" class="col">${esc(truncate(platform.toUpperCase(), colWidth, CAPS))}</text>` +
        `<text y="32" style="font-size: 20px; font-weight: 700;" fill="${theme.emphasis}">${esc(truncate(score, colWidth, 20, true))}</text>` +
        (rank ? `<text y="46" class="small secondary">${esc(truncate(rank, colWidth, SMALL))}</text>` : ''),
      config,
      70,
    );
  });

  const totalRows = Math.ceil(entries.length / 2);
  const scrolls = totalRows > VISIBLE && config.look.animations;
  const css = scrolls ? scrolling('bmscroll', pageOffsets(totalRows, VISIBLE, ROW)) : '';
  const view = `<clipPath id="bmrows"><rect x="0" y="${top - 4}" width="${WIDTH}" height="${VISIBLE * ROW}"/></clipPath>`;

  return card({
    title: title ?? 'Benchmarks',
    desc: [headline && unmarked(headline), ...entries.map(([p, r]) => `${p}: ${unmarked(r)}`)].filter(Boolean).join('. '),
    theme,
    config,
    css,
    body: [header, head, entries.length ? view + `<g clip-path="url(#bmrows)"><g${scrolls ? ' class="bmscroll"' : ''}>\n${tiles.join('\n')}\n</g></g>` : ''].filter(Boolean).join('\n'),
  });
}
