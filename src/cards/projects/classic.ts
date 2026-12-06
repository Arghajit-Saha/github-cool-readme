import type { Config } from '../../config.ts';
import type { ActiveProject } from './data.ts';
import { icon, type IconName } from '../../render/icons.ts';
import { CONTENT_TOP, PAD, TEXT, WIDTH, card, fadeIn, headerText, truncate, type Theme } from '../../render/classic.ts';
import { esc, formatCompact } from '../../text.ts';

const ROW = 46;
const TOP = CONTENT_TOP - 2;
const COL = (WIDTH - 2 * PAD) / 2;
const NAME_X = 16;

const count = (n: number, singular: string, plural = `${singular}s`) => `${formatCompact(n)} ${n === 1 ? singular : plural}`;

/** What's under a project's name: commits when only commits, otherwise total contributions. */
export function describe(p: ActiveProject): string {
  if (p.commits === p.total) return count(p.commits, 'commit');
  if (p.pullRequests === p.total) return count(p.pullRequests, 'PR');
  if (p.reviews === p.total) return count(p.reviews, 'review');
  if (p.issues === p.total) return count(p.issues, 'issue');
  return count(p.total, 'contribution');
}

function projectIcon(p: ActiveProject): IconName {
  if (p.commits > 0) return 'git-commit';
  if (p.pullRequests > 0) return 'git-pull-request';
  if (p.reviews > 0) return 'code-review';
  return 'issue-opened';
}

export function renderProjects(items: ActiveProject[], theme: Theme, config: Config): string {
  const title = config.cards.projects.title;
  const header = title ? headerText(title, PAD) : '';

  if (!items.length) {
    return card({
      title: title ?? 'Active projects',
      desc: 'No active public projects yet.',
      theme,
      config,
      body: header + `<text x="${PAD}" y="${CONTENT_TOP + 14}" class="label muted">No active public projects yet</text>`,
    });
  }

  const rows = items
    .map((p, i) =>
      fadeIn(
        PAD + (i % 2) * COL,
        TOP + Math.floor(i / 2) * ROW,
        i,
        (p.language ? `<circle cx="5" cy="8" r="5" fill="${p.language.color ?? theme.neutral}"/>` : '') +
          `<text x="${NAME_X}" y="13" class="label" style="font-weight: 600;">${esc(truncate(p.name, COL - NAME_X - 12, TEXT, true))}</text>` +
          icon(projectIcon(p), NAME_X, 19, 14) +
          `<text x="${NAME_X + 18}" y="30" class="small secondary">${esc(describe(p))}</text>`,
        config,
        70,
      ),
    )
    .join('\n');

  return card({
    title: title ?? 'Active projects',
    desc: items.map((p) => `${p.fullName}: ${describe(p)}${p.language ? `, ${p.language.name}` : ''}`).join('. '),
    theme,
    config,
    body: header + '\n' + rows,
  });
}
