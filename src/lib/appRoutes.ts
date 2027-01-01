import type { MoleculeId } from '../data/molecules';
import { moleculeIdFromHash, moleculePageHash } from './moleculeRoutes';

/** Top-level destinations. Molecule detail pages stay nested under the 3D lab. */
export type AppPage = 'home' | 'lab' | 'equations' | 'quiz' | 'molecule';

export type AppRoute =
  | { page: 'home' }
  | { page: 'lab' }
  | { page: 'equations' }
  | { page: 'quiz' }
  | { page: 'molecule'; moleculeId: MoleculeId };

/** Canonical hash paths. Hash routing keeps direct links and refreshes working on GitHub Pages. */
export const PAGE_HASH = {
  home: '#/',
  lab: '#/lab',
  equations: '#/equations',
  quiz: '#/quiz',
} as const;

/**
 * The site used to stack all three experiences on one page. Keep those old
 * anchors useful by landing on the matching standalone interface instead.
 */
const LEGACY_ALIASES: Record<string, AppRoute> = {
  '': { page: 'home' },
  '#': { page: 'home' },
  '#top': { page: 'home' },
  '#about': { page: 'home' },
  '#lab': { page: 'lab' },
  '#workbench': { page: 'lab' },
  '#method': { page: 'equations' },
  '#/method': { page: 'equations' },
  '#quiz': { page: 'quiz' },
  '#/home': { page: 'home' },
  '#/overview': { page: 'home' },
};

export function parseAppHash(rawHash: string): AppRoute {
  const moleculeId = moleculeIdFromHash(rawHash);
  if (moleculeId) return { page: 'molecule', moleculeId };

  const normalized = rawHash.trim().toLowerCase().replace(/\/+$/, '');
  const alias = LEGACY_ALIASES[normalized];
  if (alias) return alias;

  if (normalized === '#/lab') return { page: 'lab' };
  if (normalized === '#/equations') return { page: 'equations' };
  if (normalized === '#/quiz') return { page: 'quiz' };

  // Unknown or malformed hashes should never trap the visitor on a blank view.
  return { page: 'home' };
}

export function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return PAGE_HASH.home;
    case 'lab':
      return PAGE_HASH.lab;
    case 'equations':
      return PAGE_HASH.equations;
    case 'quiz':
      return PAGE_HASH.quiz;
    case 'molecule':
      return moleculePageHash(route.moleculeId);
  }
}
