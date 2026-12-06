// Active projects as a pinball-style display: one repo at a time.

import type { ActiveProject } from './data.ts';
import { describe } from './classic.ts';
import { formatCompact } from '../../text.ts';
import { textCells, textWidth } from '../../display/font.ts';
import { COLS, frame, path, type Style } from '../../display/dmd.ts';
import { fit, titleLine } from '../../display/text.ts';
import { slideshow, type Item } from '../../display/slides.ts';

function unitLabel(p: ActiveProject): string {
  if (p.commits === p.total) return p.commits === 1 ? 'COMMIT' : 'COMMITS';
  if (p.pullRequests === p.total) return p.pullRequests === 1 ? 'PR' : 'PRS';
  if (p.reviews === p.total) return p.reviews === 1 ? 'REVIEW' : 'REVIEWS';
  if (p.issues === p.total) return p.issues === 1 ? 'ISSUE' : 'ISSUES';
  return p.total === 1 ? 'CONTRIBUTION' : 'CONTRIBUTIONS';
}

export function renderDisplayProjects(items: ActiveProject[], title: string | null, style: Style): string {
  const { look } = style;
  const header = titleLine(title, style);

  if (!items.length) {
    return frame({
      title: title ?? 'Active projects',
      desc: 'No active public projects yet.',
      ...style,
      css: '',
      body: header + path(style, textCells('NO ACTIVE PROJECTS', 4, 24), look.lit),
    });
  }

  const slides: Item[][] = items.map((p, i) => {
    const counter = `${i + 1}/${items.length}`;
    const details = [unitLabel(p), p.language?.name.toUpperCase() ?? ''].filter(Boolean).join(' · ');
    return [
      { text: formatCompact(p.total).toUpperCase(), col: 4, row: 18, scale: 2, shine: true },
      { text: counter, col: COLS - 4 - textWidth(counter), row: 18, dim: true },
      { text: fit(p.name.toUpperCase(), COLS - 8), col: 4, row: 40 },
      { text: fit(details, COLS - 8), col: 4, row: 51, dim: true },
    ];
  });
  const show = slideshow('p', slides, { col: 0, row: 16, cols: COLS, rows: 51 }, style, ['push', 'type', 'wipe']);

  return frame({
    title: title ?? 'Active projects',
    desc: items.map((p) => `${p.fullName}: ${describe(p)}`).join('. '),
    ...style,
    css: show.css,
    body: `<defs>${show.defs}</defs>\n${header}\n${show.markup}`,
  });
}
