import { useLocation } from 'react-router';

/** Kept with the navigation: the page to return to and the state that page had. */
export type BackState = Readonly<{ from: string; fromState?: unknown }>;

/** Where to go back, as `BackButton` props: the page that opened this one or the given one. */
export function useBackDestination(fallbackTo: string) {
  const state = useLocation().state as Partial<BackState> | null;

  return { fallbackTo: state?.from ?? fallbackTo, state: state?.fromState };
}
