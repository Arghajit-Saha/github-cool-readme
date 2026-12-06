// Most active public projects by your contributions (commits, PRs, reviews and issues).
import type { Counted } from '../../compute.ts';
import type { RepoCounts } from '../../types.ts';

export interface ActiveProject {
  /** Short name for your own repos, owner/repo otherwise. */
  name: string;
  fullName: string;
  total: number;
  commits: number;
  pullRequests: number;
  reviews: number;
  issues: number;
  language: { name: string; color: string | null } | null;
}

export function projectsData({ snapshot, config, login, included, known }: Counted): ActiveProject[] {
  const s = config.cards.projects;
  const hidden = known(s.hide, 'cards.projects.hide');
  const windows = s.period === 'year' ? [snapshot.last12Months] : snapshot.allTime;
  const totals = new Map<string, RepoCounts>();

  for (const w of windows) {
    for (const [key, c] of Object.entries(w.byRepo)) {
      if (!included(key) || hidden.has(key)) continue;
      const r = snapshot.repos[key];
      // Public ones only, whatever the count settings say: the card would put a private repo's name on your profile.
      if (!r || r.isPrivate) continue;
      const cur = totals.get(key) ?? { commits: 0, pullRequests: 0, reviews: 0, issues: 0 };
      cur.commits += c.commits;
      cur.pullRequests += c.pullRequests;
      cur.reviews += c.reviews;
      cur.issues += c.issues;
      totals.set(key, cur);
    }
  }

  return [...totals.entries()]
    .map(([key, c]): ActiveProject => {
      const r = snapshot.repos[key];
      const main = [...r.languages].sort((a, b) => b.size - a.size)[0];
      const total = c.commits + c.pullRequests + c.reviews + c.issues;
      return {
        name: r.owner.toLowerCase() === login ? r.nameWithOwner.split('/')[1] : r.nameWithOwner,
        fullName: r.nameWithOwner,
        total,
        ...c,
        language: main ? { name: main.name, color: main.color } : null,
      };
    })
    .filter((p) => p.total > 0)
    .sort((a, b) => b.total - a.total || b.commits - a.commits || a.fullName.localeCompare(b.fullName))
    .slice(0, s.count);
}
