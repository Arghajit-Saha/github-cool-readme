import { ConfigError } from '../../shape.ts';
import type { CardDef } from '../card.ts';
import { activityData, type ActivityModel } from './data.ts';
import { renderActivity } from './classic.ts';
import { renderDisplayActivity } from './display.ts';

export interface ActivitySettings {
  title: string | null;
  /** Time window: "year" (last 12 months) or "all" (all time). */
  period: string;
}

export const activity: CardDef<'activity', ActivitySettings, ActivityModel> = {
  name: 'activity',
  on: false,
  alt: 'Activity mix',
  settings: { title: 'Activity mix', period: 'year' },
  shape: { title: 'string?', period: 'string' },
  check: (s) => {
    if (s.period !== 'year' && s.period !== 'all') {
      throw new ConfigError('"cards.activity.period" must be "year" or "all"');
    }
  },
  data: activityData,
  classic: (data, theme, config) => renderActivity(data, theme, config),
  display: (data, style, config) => renderDisplayActivity(data, config.cards.activity.title, style),
};
