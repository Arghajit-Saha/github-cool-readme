import { ConfigError } from '../../shape.ts';
import type { CardDef } from '../card.ts';
import { yearsData, type YearsModel } from './data.ts';
import { renderYears } from './classic.ts';
import { renderDisplayYears } from './display.ts';

export interface YearsSettings {
  title: string | null;
  /** How many recent years to show: up to MAX_YEARS. */
  count: number;
}

export const MAX_YEARS = 7;

export const years: CardDef<'years', YearsSettings, YearsModel> = {
  name: 'years',
  on: false,
  alt: 'Yearly activity',
  settings: { title: 'Yearly activity', count: MAX_YEARS },
  shape: { title: 'string?', count: 'number' },
  check: (s) => {
    if (s.count > MAX_YEARS) throw new ConfigError(`"cards.years.count" must be at most ${MAX_YEARS}`);
  },
  data: yearsData,
  classic: (data, theme, config) => renderYears(data, theme, config),
  display: (data, style, config) => renderDisplayYears(data, config.cards.years.title, style),
};
