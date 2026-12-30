/**
 * Row of the side menu. Icons take the same 28px as the logo and the avatar: with the menu folded
 * everything is centered, and unfolded all the texts start at the same point.
 * On mobile the ones in the header become round buttons.
 */
export const SIDEBAR_ITEM_CLASS_NAME =
  'relative flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-left text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-accent aria-[current=page]:bg-accent aria-[current=page]:text-foreground md:h-10 [&_svg]:size-4.5 [&_svg]:shrink-0 md:[&_svg]:mx-1 md:[&_svg]:size-5 aria-[current=page]:[&_svg]:text-link';

/** Text of a row. When the menu folds it fades out in place, still there for screen readers. */
export const SIDEBAR_LABEL_CLASS_NAME =
  'truncate md:transition-opacity md:duration-200 md:ease-linear md:motion-reduce:transition-none';
