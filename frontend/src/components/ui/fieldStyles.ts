/** What every form field shares, so that they all look the same. */
export const FIELD_SURFACE = 'rounded-md border border-input bg-card';

/** Height of the fields of one line: taller on mobile, to touch them easily. */
export const FIELD_HEIGHT = 'h-11 md:h-9';

/** Box of a field that receives the focus itself. On mobile, 16px text keeps iOS from zooming in. */
export const FIELD_BOX = `${FIELD_SURFACE} w-full min-w-0 px-3 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40`;
