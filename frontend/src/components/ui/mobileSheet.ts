/** Turns the popup into a sheet at the bottom of the screen on mobile. */
export const MOBILE_SHEET = {
  positioner:
    'max-md:fixed! max-md:inset-x-2! max-md:top-auto! max-md:bottom-[calc(0.5rem+env(safe-area-inset-bottom))]! max-md:transform-none!',
  popup:
    'max-md:max-h-[80dvh] max-md:w-full max-md:rounded-3xl max-md:bg-popover max-md:p-2.5 max-md:shadow-[0_0_0_100vmax_rgb(0_0_0/45%)] max-md:backdrop-filter-none',
};
