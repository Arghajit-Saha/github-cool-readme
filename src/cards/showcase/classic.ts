import type { Config } from '../../config.ts';
import type { ShowcaseItem } from './data.ts';
import { icon } from '../../render/icons.ts';
import {
  CONTENT_TOP, PAD, SMALL, TEXT, WIDTH, card, fadeIn, headerText, pageOffsets, scrolling, textWidth, truncate, type Theme,
} from '../../render/classic.ts';
import { esc, formatCompact } from '../../text.ts';

const VISIBLE = 2;
const ROW = 68;
const TOP = CONTENT_TOP - 2;

export function renderShowcase(items: ShowcaseItem[], theme: Theme, config: Config): string {
  const title = config.cards.showcase.title;
  const header = title ? headerText(title, PAD) : '';

  if (!items.length) {
    return card({
      title: title ?? 'Selected work',
      desc: 'No featured repositories yet.',
      theme,
      config,
      body: header + `<text x="${PAD}" y="${CONTENT_TOP + 14}" class="label muted">No featured repositories yet</text>`,
    });
  }

  const width = WIDTH - 2 * PAD;
  const rows = items
    .map((item, i) => {
      const stars = item.stars && item.stars > 0 ? formatCompact(item.stars) : '';
      const starsRoom = stars ? textWidth(stars, SMALL) + 22 : 0;
      const dot = item.language
        ? `<circle cx="5" cy="8" r="5" fill="${item.language.color ?? theme.neutral}"/>`
        : icon('repo', 0, 1, 14);
      const nameRoom = width - 18 - starsRoom;
      const nameText = truncate(item.name, nameRoom, TEXT, true);
      const starMarkup = stars
        ? icon('star', width - textWidth(stars, SMALL) - 18, 2, 14) +
          `<text x="${width}" y="13" class="small secondary" style="font-weight: 600;" text-anchor="end">${stars}</text>`
        : '';
      const tags = item.tags ? `<text x="16" y="30" class="small" fill="${theme.emphasis}">${esc(truncate(item.tags, width - 16, SMALL))}</text>` : '';
      const descY = item.tags ? 48 : 32;
      const desc = item.desc ? `<text x="16" y="${descY}" class="small secondary">${esc(truncate(item.desc, width - 16, SMALL))}</text>` : '';

      return fadeIn(
        PAD,
        TOP + i * ROW,
        i,
        dot +
          `<text x="16" y="13" class="label" style="font-weight: 600;">${esc(nameText)}</text>` +
          starMarkup +
          tags +
          desc,
        config,
      );
    })
    .join('\n');

  const scrolls = items.length > VISIBLE && config.look.animations;
  const css = scrolls ? scrolling('scscroll', pageOffsets(items.length, VISIBLE, ROW)) : '';
  const view = `<clipPath id="scrows"><rect x="0" y="${TOP - 4}" width="${WIDTH}" height="${VISIBLE * ROW}"/></clipPath>`;

  return card({
    title: title ?? 'Selected work',
    desc: items.map((i) => `${i.name}${i.tags ? ` (${i.tags})` : ''}${i.desc ? `: ${i.desc}` : ''}`).join('. '),
    theme,
    config,
    css,
    body: header + view + `<g clip-path="url(#scrows)"><g${scrolls ? ' class="scscroll"' : ''}>\n${rows}\n</g></g>`,
  });
}
