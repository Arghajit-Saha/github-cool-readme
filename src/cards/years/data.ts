// Yearly activity: contributions per calendar year from account creation until now.
import { sumWindows, type Counted } from '../../compute.ts';

export interface YearItem {
  year: string;
  short: string;
  total: number;
  commits: number;
  pullRequests: number;
  reviews: number;
  issues: number;
}

export interface YearsModel {
  items: YearItem[];
  best: YearItem | null;
  latest: YearItem | null;
  totalAllTime: number;
  average: number;
}

export function yearsData(counted: Counted): YearsModel {
  const { snapshot, config } = counted;
  const sorted = [...snapshot.allTime].sort((a, b) => a.from.localeCompare(b.from));
  const all: YearItem[] = sorted.map((w) => {
    const counts = sumWindows([w], counted);
    const year = w.from.slice(0, 4);
    const total = counts.commits + counts.pullRequests + counts.reviews + counts.issues;
    return { year, short: `'${year.slice(-2)}`, total, ...counts };
  });

  const totalAllTime = all.reduce((s, y) => s + y.total, 0);
  const items = all.slice(-config.cards.years.count);
  const max = Math.max(0, ...items.map((y) => y.total));
  const best = max > 0 ? items.reduce((top, y) => (y.total >= top.total ? y : top), items[0]) : null;
  const latest = items.at(-1) ?? null;
  const average = items.length ? Math.round(items.reduce((s, y) => s + y.total, 0) / items.length) : 0;

  return { items, best, latest, totalAllTime, average };
}
