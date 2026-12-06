// The summary card's numbers: what you did in the last 12 months and all time, the stars your
// repos earned, and the share of days you were active.
import { sumWindows, type Counted } from '../../compute.ts';
import type { Config } from '../../config.ts';

export type CountKey = 'commits' | 'pullRequests' | 'reviews' | 'issues';

export interface SummaryModel {
  title: string | null;
  ring: Config['cards']['summary']['ring'];
  rows: { key: CountKey; label: string; last12Months: number; allTime: number }[];
  /** Stars received in the last 12 months, and the current total. */
  stars: { last12Months: number; allTime: number };
  activity: { activeDays: number; totalDays: number; percent: number };
}

const ROW_LABELS: Record<CountKey, string> = {
  commits: 'Commits',
  pullRequests: 'PRs created',
  reviews: 'PRs reviewed',
  issues: 'Issues',
};

export function summaryData(counted: Counted): SummaryModel {
  const { snapshot, config, included } = counted;
  const last12 = sumWindows([snapshot.last12Months], counted);
  const all = sumWindows(snapshot.allTime, counted);
  const activeDays = snapshot.calendar.filter((d) => d.count > 0).length;
  const totalDays = snapshot.calendar.length;

  const summary: SummaryModel = {
    title: config.cards.summary.title,
    ring: config.cards.summary.ring,
    rows: (Object.keys(ROW_LABELS) as CountKey[]).map((key) => ({
      key,
      label: ROW_LABELS[key],
      last12Months: last12[key],
      allTime: all[key],
    })),
    stars: snapshot.ownedRepos
      .filter((k) => included(k) && !snapshot.repos[k].isFork)
      .reduce(
        (sum, k) => ({
          last12Months: sum.last12Months + (snapshot.recentStars[k] ?? 0),
          allTime: sum.allTime + snapshot.repos[k].stars,
        }),
        { last12Months: 0, allTime: 0 },
      ),
    activity: {
      activeDays,
      totalDays,
      percent: totalDays ? Math.round((activeDays / totalDays) * 100) : 0,
    },
  };
  return summary;
}
