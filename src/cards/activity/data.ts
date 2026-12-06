// Activity mix: share of commits, pull requests, code reviews and issues.
import { sumWindows, type Counted } from '../../compute.ts';

export type ActivityKey = 'commits' | 'pullRequests' | 'reviews' | 'issues';

export interface ActivityItem {
  key: ActivityKey;
  label: string;
  count: number;
  percent: number;
}

export interface ActivityModel {
  period: 'year' | 'all';
  total: number;
  items: ActivityItem[];
}

const LABELS: Record<ActivityKey, string> = {
  commits: 'Commits',
  pullRequests: 'PRs created',
  reviews: 'PRs reviewed',
  issues: 'Issues',
};

const KEYS: ActivityKey[] = ['commits', 'pullRequests', 'reviews', 'issues'];

export function activityData(counted: Counted): ActivityModel {
  const period = counted.config.cards.activity.period as 'year' | 'all';
  const windows = period === 'year' ? [counted.snapshot.last12Months] : counted.snapshot.allTime;
  const counts = sumWindows(windows, counted);
  const total = KEYS.reduce((sum, key) => sum + counts[key], 0);
  const items: ActivityItem[] = total
    ? KEYS.map((key) => ({
        key,
        label: LABELS[key],
        count: counts[key],
        percent: (counts[key] / total) * 100,
      }))
    : [];
  return { period, total, items };
}
