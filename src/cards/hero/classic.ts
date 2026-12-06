import type { Config } from '../../config.ts';
import type { HeroModel } from './data.ts';
import { icon } from '../../render/icons.ts';
import { CONTENT_TOP, PAD, SMALL, TEXT, WIDTH, card, fadeIn, headerText, markedText, truncate, type Theme } from '../../render/classic.ts';
import { esc, unmarked } from '../../text.ts';

const ROLE_HOLD = 3.2;
const ROLE_FADE = 0.45;

export function renderHero(m: HeroModel, theme: Theme, config: Config): string {
  const title = config.cards.hero.title;
  const animate = config.look.animations;
  const header = (title ? headerText(title, PAD) : '') + headerText(m.handle, WIDTH - PAD, 'end');
  const room = WIDTH - 2 * PAD;

  const name = fadeIn(
    PAD,
    CONTENT_TOP + 24,
    0,
    `<text style="font-size: 24px; font-weight: 700;">${markedText(m.name, room * (TEXT / 24), 24, theme.emphasis, true)}</text>`,
    config,
  );

  const sub = m.subtitle
    ? fadeIn(PAD, CONTENT_TOP + 52, 1, `<text class="label secondary">${markedText(m.subtitle, room, TEXT, theme.emphasis)}</text>`, config)
    : '';

  const badge = m.badge
    ? fadeIn(
        PAD,
        CONTENT_TOP + 76,
        2,
        icon('terminal', 0, -11, 14) + `<text x="20" class="small muted">${esc(truncate(m.badge, room - 20, SMALL))}</text>`,
        config,
      )
    : '';

  let rolesMarkup = '';
  let css = '';
  const roles = m.roles;
  if (roles.length) {
    const y = CONTENT_TOP + (m.badge ? 114 : 100);
    const turns = roles.length > 1 && animate;
    const shown = turns ? roles : roles.slice(0, 1);
    rolesMarkup = shown
      .map((r, i) => {
        const line = `<text class="label" style="font-weight: 600;">${markedText(r, room, TEXT, theme.emphasis, true)}</text>`;
        const wrapped = fadeIn(PAD, y, 3, line, config);
        return turns ? `<g class="hero-role" style="animation-delay: ${(i * ROLE_HOLD).toFixed(2)}s">${wrapped}</g>` : wrapped;
      })
      .join('\n');
    if (turns) {
      const total = roles.length * ROLE_HOLD;
      const pct = (t: number) => `${+((t / total) * 100).toFixed(2)}%`;
      css =
        `\n  .hero-role { opacity: 0; animation: hero-role ${total}s linear infinite backwards; }` +
        `\n  @keyframes hero-role { 0% { opacity: 0; } ${pct(ROLE_FADE)}, ${pct(ROLE_HOLD - ROLE_FADE)} { opacity: 1; } ${pct(ROLE_HOLD)}, 100% { opacity: 0; } }`;
    }
  }

  return card({
    title: title ?? unmarked(m.name),
    desc: [unmarked(m.name), m.handle, m.subtitle, m.badge, ...m.roles.map(unmarked)].filter(Boolean).join(' · '),
    theme,
    config,
    css,
    body: [header, name, sub, badge, rolesMarkup].filter(Boolean).join('\n'),
  });
}
