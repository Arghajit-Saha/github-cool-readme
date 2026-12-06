import { ConfigError } from '../../shape.ts';
import type { CardDef } from '../card.ts';
import { projectsData, type ActiveProject } from './data.ts';
import { renderProjects } from './classic.ts';
import { renderDisplayProjects } from './display.ts';

export interface ProjectsSettings {
  title: string | null;
  /** How many repos: up to MAX_PROJECTS, the rows that fit on the card. */
  count: number;
  /** Repos left out, as "repo" or "owner/repo". */
  hide: string[];
  /** Time window: "year" (last 12 months) or "all" (all time). */
  period: string;
}

export const MAX_PROJECTS = 6;

export const projects: CardDef<'projects', ProjectsSettings, ActiveProject[]> = {
  name: 'projects',
  on: false,
  alt: 'Active projects',
  settings: { title: 'Active projects', count: MAX_PROJECTS, hide: [], period: 'year' },
  shape: { title: 'string?', count: 'number', hide: 'string[]', period: 'string' },
  check: (s) => {
    if (s.count > MAX_PROJECTS) throw new ConfigError(`"cards.projects.count" must be at most ${MAX_PROJECTS}`);
    if (s.period !== 'year' && s.period !== 'all') {
      throw new ConfigError('"cards.projects.period" must be "year" or "all"');
    }
  },
  data: projectsData,
  classic: (data, theme, config) => renderProjects(data, theme, config),
  display: (data, style, config) => renderDisplayProjects(data, config.cards.projects.title, style),
};
