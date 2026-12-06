import type { Config } from '../../config.ts';
import { icon, type IconName } from '../../render/icons.ts';
import {
  CAPS, CONTENT_TOP, PAD, TEXT, WIDTH, card, fadeIn, headerText, pageOffsets, scrolling, truncate, type Theme,
} from '../../render/classic.ts';
import { esc } from '../../text.ts';

const VISIBLE = 3;
const ROW = 46;
const TOP = CONTENT_TOP - 2;

function contactIcon(channel: string): IconName {
  const k = channel.toLowerCase();
  if (k.includes('mail')) return 'mail';
  if (k.includes('github')) return 'mark-github';
  if (k.includes('leet') || k.includes('code')) return 'code';
  return 'link';
}

export function renderContact(theme: Theme, config: Config): string {
  const { title, items } = config.cards.contact;
  const header = title ? headerText(title, PAD) : '';
  const entries = Object.entries(items);

  if (!entries.length) {
    return card({
      title: title ?? 'Contact',
      desc: 'No contact details yet.',
      theme,
      config,
      body: header + `<text x="${PAD}" y="${CONTENT_TOP + 14}" class="label muted">No contact details yet</text>`,
    });
  }

  const room = WIDTH - 2 * PAD - 28;
  const rows = entries
    .map(([channel, value], i) =>
      fadeIn(
        PAD,
        TOP + i * ROW,
        i,
        icon(contactIcon(channel), 0, 6, 16) +
          `<text x="26" y="12" class="col" fill="${theme.emphasis}">${esc(truncate(channel.toUpperCase(), room, CAPS))}</text>` +
          `<text x="26" y="30" class="label">${esc(truncate(value, room, TEXT))}</text>`,
        config,
      ),
    )
    .join('\n');

  const scrolls = entries.length > VISIBLE && config.look.animations;
  const css = scrolls ? scrolling('ctscroll', pageOffsets(entries.length, VISIBLE, ROW)) : '';
  const view = `<clipPath id="ctrows"><rect x="0" y="${TOP - 4}" width="${WIDTH}" height="${VISIBLE * ROW}"/></clipPath>`;

  return card({
    title: title ?? 'Contact',
    desc: entries.map(([c, v]) => `${c}: ${v}`).join('. '),
    theme,
    config,
    css,
    body: header + view + `<g clip-path="url(#ctrows)"><g${scrolls ? ' class="ctscroll"' : ''}>\n${rows}\n</g></g>`,
  });
}
