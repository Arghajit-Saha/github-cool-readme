import type { CardDef } from '../card.ts';
import { showcaseData, type ShowcaseItem } from './data.ts';
import { renderShowcase } from './classic.ts';
import { renderDisplayShowcase } from './display.ts';

export interface ShowcaseSettings {
  title: string | null;
  /** Featured repos: "repo" or "owner/repo" -> "Tag1 · Tag2 | Short description". */
  repos: Record<string, string>;
}

export const showcase: CardDef<'showcase', ShowcaseSettings, ShowcaseItem[]> = {
  name: 'showcase',
  on: false,
  alt: 'Selected work',
  settings: { title: 'Selected work', repos: {} },
  shape: { title: 'string?', repos: 'strings' },
  data: showcaseData,
  classic: (data, theme, config) => renderShowcase(data, theme, config),
  display: (data, style, config) => renderDisplayShowcase(data, config.cards.showcase.title, style),
};
