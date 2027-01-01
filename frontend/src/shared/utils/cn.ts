import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Text styles and shadows defined in index.css. A text style replaces any earlier size, weight or
// colour, and a shadow replaces any other one.
const twMerge = extendTailwindMerge<'text-style'>({
  extend: {
    theme: { shadow: ['card', 'edge', 'outline'] },
    classGroups: { 'text-style': [{ text: ['display', 'title', 'heading', 'label'] }] },
    conflictingClassGroups: {
      'text-style': [
        'font-size',
        'font-weight',
        'leading',
        'text-color',
        'text-transform',
        'tracking',
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
