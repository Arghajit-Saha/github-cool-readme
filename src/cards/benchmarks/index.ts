import type { CardDef } from '../card.ts';
import { renderBenchmarks } from './classic.ts';
import { renderDisplayBenchmarks } from './display.ts';

export interface BenchmarksSettings {
  title: string | null;
  /** Summary line (e.g. problems solved & contest wins). Supports *accent* marks. */
  headline: string | null;
  /** Platform -> "rating · rank", e.g. LeetCode: "2020 · Knight". */
  ratings: Record<string, string>;
}

export const benchmarks: CardDef<'benchmarks', BenchmarksSettings, null> = {
  name: 'benchmarks',
  on: false,
  alt: 'Benchmarks',
  settings: { title: 'Benchmarks', headline: null, ratings: {} },
  shape: { title: 'string?', headline: 'string?', ratings: 'strings' },
  data: () => null,
  classic: (_data, theme, config) => renderBenchmarks(theme, config),
  display: (_data, style, config) => renderDisplayBenchmarks(config.cards.benchmarks, style),
};
