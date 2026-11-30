/**
 * The two fixed picture shapes the shop shows. Owners crop to these in admin and the backend
 * only accepts exactly these pixel sizes, so the storefront can lay them out without guessing.
 * Tailwind classes in the components express the same ratios (aspect-[var(--hero-phone-ratio)] / sm:aspect-[var(--hero-ratio)]
 * for the cover, driven by COVER_IMAGE; aspect-[4/3] for dishes); change them together.
 */

/** Shop cover banner: 5:1 stored at 1920 x 384. */
export const COVER_IMAGE = {
  width: 1920,
  height: 384,
  /** Shown on desktop and tablets (sm and up) */
  ratio: 5,
  /** Phones show the centre 3:1 part of the banner (the middle 1152 x 384) */
  phoneRatio: 3,
} as const;

/** Dish photo: 4:3 stored at 1200 x 900. */
export const DISH_IMAGE = {
  width: 1200,
  height: 900,
  ratio: 4 / 3,
} as const;
