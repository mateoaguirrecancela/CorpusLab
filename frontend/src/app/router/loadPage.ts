import { type ComponentType } from 'react';
import { PageLoadError } from '@/app/router/PageLoadError';

type PageModule = Readonly<{ default: ComponentType }>;

/**
 * Downloads the code of a page for its route. When it fails, such as with no connection or after a
 * new version replaces the files, the message takes the place of the page and the menu still works.
 */
export async function loadPage(
  importPage: () => Promise<PageModule>,
): Promise<{ Component: ComponentType }> {
  try {
    return { Component: (await importPage()).default };
  } catch {
    return { Component: PageLoadError };
  }
}
