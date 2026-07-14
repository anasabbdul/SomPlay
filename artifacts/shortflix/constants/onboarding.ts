/**
 * SomPlay first-launch onboarding — 4 pages.
 *
 * IMAGE SPECS (replace files in assets/images/onboarding/):
 * - Size: 1080 × 1440 px (portrait 3:4)
 * - Format: PNG
 * - Safe zone: keep faces / key UI in the upper 55% — bottom fades under copy
 * - Style: dark cinematic, SomPlay pink #FF2A6D + gold VIP #FFB800 accents, no clutter text baked in
 */

export const ONBOARDING_PAGES = [
  {
    id: 'welcome',
    image: require('../assets/images/onboarding/01-welcome.png'),
    eyebrow: 'Welcome',
    title: 'Cinema,\nin your pocket',
    body: 'Intimate short dramas — romance, rivalry, and twists built for late nights.',
    cta: 'Continue',
  },
  {
    id: 'plays',
    image: require('../assets/images/onboarding/02-plays.png'),
    eyebrow: 'Plays',
    title: 'Discover.\nThen dive in.',
    body: 'Swipe a vertical feed of films. Love one? Open the full series in a tap.',
    cta: 'Continue',
  },
  {
    id: 'coins',
    image: require('../assets/images/onboarding/03-coins.png'),
    eyebrow: 'Coins',
    title: 'Watch more,\nyour way',
    body: 'Claim daily coins to unlock episodes — keep the story going without VIP.',
    cta: 'Continue',
  },
  {
    id: 'premium',
    image: require('../assets/images/onboarding/04-premium.png'),
    eyebrow: 'Premium',
    title: 'All access,\nno limits',
    body: 'Unlimited episodes, downloads, and early drops — whenever you’re ready.',
    cta: 'Begin',
  },
] as const;
