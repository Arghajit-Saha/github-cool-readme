import type { CardDef } from '../card.ts';
import { renderContact } from './classic.ts';
import { renderDisplayContact } from './display.ts';

export interface ContactSettings {
  title: string | null;
  /** Channel -> handle, email or URL. */
  items: Record<string, string>;
}

export const contact: CardDef<'contact', ContactSettings, null> = {
  name: 'contact',
  on: false,
  alt: 'Contact',
  settings: { title: 'Contact', items: {} },
  shape: { title: 'string?', items: 'strings' },
  data: () => null,
  classic: (_data, theme, config) => renderContact(theme, config),
  display: (_data, style, config) => renderDisplayContact(config.cards.contact, style),
};
