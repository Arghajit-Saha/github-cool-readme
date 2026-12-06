// Hero card: name, GitHub handle, affiliation/subtitle and cycling focus roles.
import type { Counted } from '../../compute.ts';

export interface HeroModel {
  name: string;
  handle: string;
  subtitle: string | null;
  roles: string[];
  badge: string | null;
}

export function heroData({ snapshot, config }: Counted): HeroModel {
  const s = config.cards.hero;
  const login = snapshot.user.login;
  return {
    name: s.name ?? snapshot.user.name ?? login,
    handle: `@${login}`,
    subtitle: s.subtitle,
    roles: s.roles,
    badge: s.badge,
  };
}
