import { type ReactNode } from 'react';

type CardScrollProps = Readonly<{ children: ReactNode }>;

/**
 * Limits how tall the content of a card can be: beyond that, it scrolls. The same limit for all.
 * The padding, taken back with margins, is for the rows that go past the edges of the content.
 */
export function CardScroll({ children }: CardScrollProps) {
  return <div className="-m-2 max-h-128 overflow-y-auto p-2">{children}</div>;
}
