/**
 * Canonical Design Consistency Rules — 5-Colour Organic Heritage Design System.
 * Single source of truth for palette documentation, spacing, radii, elevation, control heights, aspect ratios, and transitions.
 */

export const DESIGN_SYSTEM_COLORS = {
  background: {
    hex: '#F4F1E8',
    token: 'warm-cream',
    alias: 'bg-canvas',
    usage: 'Main page canvas and warm background sections',
  },
  surface: {
    hex: '#C9D6A3',
    token: 'sage-surface',
    alias: 'matcha-surface',
    usage: 'Hero showcase frame, featured card surfaces, soft section highlights',
  },
  secondary: {
    hex: '#6B8F47',
    token: 'sage-green',
    alias: 'matcha-secondary',
    usage: 'Pure Veg badges, In-Stock badges, active states, secondary highlights, icons',
  },
  accent: {
    hex: '#E8B87A',
    token: 'amber-glow',
    alias: 'honey-accent',
    usage: 'Warm honey accent pills, active weight selector borders/fills, subtle highlights',
  },
  primaryText: {
    hex: '#2F3B24',
    token: 'walnut-brown',
    alias: 'forest-ink',
    usage: 'Headings, body copy, dark pill CTAs, footer background, high-contrast UI ink',
  },
  cardWhite: {
    hex: '#FFFFFF',
    token: 'surface-white',
    alias: 'pure-white',
    usage: 'Clean product cards, form inputs, modals, cart rows',
  },
  criticalAlert: {
    hex: '#EA2E00',
    token: 'orange-red',
    alias: 'orange-red',
    usage: 'Destructive actions, error messages, and Out of Stock alerts',
  },
};

export const SPACING_SCALE = {
  sectionY: 'py-12 sm:py-16',
  sectionCompactY: 'py-8 sm:py-10',
  containerX: 'px-4 sm:px-6 lg:px-8',
  cardPadding: 'p-5 sm:p-6',
  cardCompactPadding: 'p-4 sm:p-5',
  gridGap: 'gap-6',
  stackGap: 'space-y-4',
};

export const BORDER_RADII = {
  card: 'rounded-2xl',
  modal: 'rounded-2xl',
  control: 'rounded-xl',
  chip: 'rounded-lg',
  pill: 'rounded-full',
};

export const SHADOW_ELEVATIONS = {
  card: 'shadow-[0_6px_24px_-6px_rgba(47,59,36,0.10)]',
  cardHover: 'hover:shadow-[0_12px_30px_-8px_rgba(47,59,36,0.16)]',
  modal: 'shadow-[0_20px_50px_-12px_rgba(47,59,36,0.24)]',
  toast: 'shadow-[0_10px_28px_-6px_rgba(47,59,36,0.18)]',
  button: 'shadow-xs',
};

export const CONTROL_HEIGHTS = {
  sm: 'h-9',
  md: 'h-11',
  lg: 'h-12',
};

export const BUTTON_HEIGHT_CLASSES = {
  sm: `${CONTROL_HEIGHTS.sm} px-3.5 text-xs gap-1.5 ${BORDER_RADII.control}`,
  md: `${CONTROL_HEIGHTS.md} px-5 text-sm gap-2 ${BORDER_RADII.control}`,
  lg: `${CONTROL_HEIGHTS.lg} px-6 text-base gap-2.5 ${BORDER_RADII.control}`,
};

export const INPUT_STYLE_TOKENS = {
  height: CONTROL_HEIGHTS.md,
  radius: BORDER_RADII.control,
  surface: 'bg-pure-white text-walnut-brown placeholder:text-walnut-brown/45',
  border: 'border border-walnut-brown/25',
  focus: 'focus:outline-none focus:border-sage-green focus:ring-2 focus:ring-sage-green/35',
  error: 'border-orange-red focus:border-orange-red focus:ring-orange-red/25',
  disabled: 'disabled:cursor-not-allowed disabled:bg-warm-cream/60 disabled:opacity-70',
};

export const IMAGE_ASPECT_RATIOS = {
  card: 'aspect-[4/3]',
  thumbnail: 'aspect-square',
  hero: 'aspect-[16/9]',
};

export const RESPONSIVE_BREAKPOINTS = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

export const INTERACTION_TRANSITIONS = {
  control: 'transition-colors duration-150',
  card: 'transition-all duration-200',
  media: 'transition-transform duration-300 group-hover:scale-[1.03]',
  focusRing:
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-green/55 focus-visible:ring-offset-1',
};

const DESIGN_SYSTEM = {
  DESIGN_SYSTEM_COLORS,
  SPACING_SCALE,
  BORDER_RADII,
  SHADOW_ELEVATIONS,
  CONTROL_HEIGHTS,
  BUTTON_HEIGHT_CLASSES,
  INPUT_STYLE_TOKENS,
  IMAGE_ASPECT_RATIOS,
  RESPONSIVE_BREAKPOINTS,
  INTERACTION_TRANSITIONS,
};

export default DESIGN_SYSTEM;
