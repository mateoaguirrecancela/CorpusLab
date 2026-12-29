import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Text styles defined in index.css. They replace any earlier size, weight or colour.
const twMerge = extendTailwindMerge<'text-style'>({
  extend: {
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
