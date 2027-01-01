import type { Route } from '../types';

export type Tool = 'analyze' | 'generate' | 'compare' | 'dictionaries' | 'guide';

/** Each tool has its own accent colour; reference pages share one. */
export function toolForRoute(route: Route): Tool {
  switch (route) {
    case 'analyze':
    case 'generate':
    case 'compare':
    case 'dictionaries':
      return route;
    default:
      return 'guide';
  }
}
