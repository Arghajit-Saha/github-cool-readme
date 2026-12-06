import type { CardDef } from '../card.ts';
import { heroData, type HeroModel } from './data.ts';
import { renderHero } from './classic.ts';
import { renderDisplayHero } from './display.ts';

export interface HeroSettings {
  title: string | null;
  /** Display name; defaults to your GitHub profile name or login. Supports *accent* marks. */
  name: string | null;
  /** Short affiliation or tagline under the name. */
  subtitle: string | null;
  /** Focus areas / roles that cycle in an animated ticker. */
  roles: string[];
  /** Optional status or environment note. */
  badge: string | null;
}

export const hero: CardDef<'hero', HeroSettings, HeroModel> = {
  name: 'hero',
  on: false,
  alt: 'Profile',
  settings: { title: null, name: null, subtitle: null, roles: [], badge: null },
  shape: { title: 'string?', name: 'string?', subtitle: 'string?', roles: 'string[]', badge: 'string?' },
  data: heroData,
  classic: (data, theme, config) => renderHero(data, theme, config),
  display: (data, style, config) => renderDisplayHero(data, config.cards.hero.title, style),
};
