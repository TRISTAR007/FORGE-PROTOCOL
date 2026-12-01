/** Single source for the product name, so a future rename is one edit. */
export const APP_NAME = 'Level Up Dojo';
export const APP_NAME_UPPER = 'LEVEL UP DOJO';
export const APP_SHORT_NAME = 'Dojo';
export const APP_TAGLINE = 'Your real-life training arc';

/**
 * The Level Up Dojo mark: two stacked "level up" chevrons and a spark,
 * drawn on a 24×24 viewBox with round 3px strokes. Reused by the in-app
 * logo, generated app icons, the OG image and share cards.
 */
export const LOGO_PATHS = ['M5 13.5 12 6.5l7 7', 'M5 19.5l7-7 7 7'];
export const LOGO_SPARK = 'M19 2.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z';

export const BRAND = {
  bg: '#121216',
  surface: '#1C1C22',
  surfaceRaised: '#24242B',
  line: '#33333D',
  ink: '#EDEBF2',
  muted: '#B0ADBC',
  faint: '#8A8797',
  primary: '#9A8FE0',
  violet: '#5E54A8',
  gold: '#D4A84F',
  aqua: '#6CB4D9',
  ok: '#5BBF85',
};

/** CSS gradient used on the logo tile and primary hero accents. */
export const BRAND_GRADIENT = `linear-gradient(135deg, ${BRAND.primary} 0%, ${BRAND.violet} 100%)`;
