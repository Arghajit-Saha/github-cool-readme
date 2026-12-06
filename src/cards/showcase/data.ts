// Showcase card: featured repositories with tech tags, descriptions, and live stars when available.
import type { Counted } from '../../compute.ts';
import { repoKey } from '../../repos.ts';

export interface ShowcaseItem {
  name: string;
  tags: string;
  desc: string;
  stars: number | null;
  language: { name: string; color: string | null } | null;
}

export function showcaseData({ snapshot, config, login, included }: Counted): ShowcaseItem[] {
  const entries = Object.entries(config.cards.showcase.repos);
  return entries.map(([ref, raw]) => {
    const [left, right] = raw.includes('|') ? raw.split('|', 2) : ['', raw];
    const tags = left.trim();
    const desc = right.trim();
    const key = repoKey(ref, login);
    const r = snapshot.repos[key];
    const visible = r && !r.isPrivate && included(key);
    const main = visible ? [...r.languages].sort((a, b) => b.size - a.size)[0] : undefined;
    return {
      name: ref.includes('/') && r?.owner.toLowerCase() !== login ? ref : ref.split('/').pop()!,
      tags,
      desc,
      stars: visible ? r.stars : null,
      language: main ? { name: main.name, color: main.color } : null,
    };
  });
}
