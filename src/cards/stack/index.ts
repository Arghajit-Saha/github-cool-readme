import type { CardDef } from '../card.ts';
import { renderStack } from './classic.ts';
import { renderDisplayStack } from './display.ts';

export interface StackSettings {
  title: string | null;
  /** Category -> tools list (supports *accent* marks). */
  groups: Record<string, string>;
}

export const stack: CardDef<'stack', StackSettings, null> = {
  name: 'stack',
  on: false,
  alt: 'Tech stack',
  settings: { title: 'Tech stack', groups: {} },
  shape: { title: 'string?', groups: 'strings' },
  data: () => null,
  classic: (_data, theme, config) => renderStack(theme, config),
  display: (_data, style, config) => renderDisplayStack(config.cards.stack, style),
};
