import { useLocation } from 'react-router';

/** Kept with the navigation: the page to return to, when it is not the usual one. */
export type BackState = Readonly<{ from: string }>;

/** Page to go back to: the one that opened this page or, without it, the given one. */
export function useBackDestination(fallbackTo: string): string {
  const state = useLocation().state as Partial<BackState> | null;

  return state?.from ?? fallbackTo;
}
