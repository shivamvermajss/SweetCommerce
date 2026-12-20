import { BRAND_COLORS } from './brandConfig.js';

/**
 * Canonical Modern Indian Heritage colour palette specification.
 * Single source of truth for JavaScript components, charts, and documentation.
 */
export const COLOR_PALETTE = {
  warmCream: {
    name: 'Warm Heritage Cream',
    hex: BRAND_COLORS.warmCream,
    cssVar: '--color-warm-cream',
    token: 'warm-cream',
    aliasCssVar: '--color-bg-canvas',
    role: 'Primary Background',
    usage: 'Main page canvas and warm organic background sections',
  },
  sageSurface: {
    name: 'Soft Matcha Surface',
    hex: BRAND_COLORS.sageSurface,
    cssVar: '--color-sage-surface',
    token: 'sage-surface',
    aliasCssVar: '--color-matcha-surface',
    role: 'Editorial Highlight Surface',
    usage: 'Hero showcase frame, featured card surfaces, and soft section highlights',
  },
  walnutBrown: {
    name: 'Deep Forest Moss',
    hex: BRAND_COLORS.walnutBrown,
    cssVar: '--color-walnut-brown',
    token: 'walnut-brown',
    aliasCssVar: '--color-forest-ink',
    role: 'Primary Text & Dark Surfaces',
    usage: 'Headings, body copy, dark pill CTAs, footer background, and admin sidebar',
  },
  sageGreen: {
    name: 'Earthy Matcha Green',
    hex: BRAND_COLORS.sageGreen,
    cssVar: '--color-sage-green',
    token: 'sage-green',
    aliasCssVar: '--color-matcha-secondary',
    role: 'Secondary & Freshness Accent',
    usage: 'Pure Veg badges, In-Stock badges, active states, secondary highlights, icons',
  },
  amberGlow: {
    name: 'Warm Honey Amber',
    hex: BRAND_COLORS.amberGlow,
    cssVar: '--color-amber-glow',
    token: 'amber-glow',
    aliasCssVar: '--color-honey-accent',
    role: 'Warm Artisanal Accent',
    usage: 'Honey accent pills, active weight selector fills, navbar count badges, dark-bg highlights',
  },
  orangeRed: {
    name: 'Alert Crimson',
    hex: BRAND_COLORS.orangeRed,
    cssVar: '--color-orange-red',
    token: 'orange-red',
    role: 'Critical & Destructive Alert',
    usage: 'Strictly reserved for destructive actions, error messages, and Out of Stock alerts',
  },
  pureWhite: {
    name: 'Surface White',
    hex: BRAND_COLORS.pureWhite,
    cssVar: '--color-pure-white',
    token: 'pure-white',
    aliasCssVar: '--color-surface-white',
    role: 'Card & Container Surface',
    usage: 'Clean product cards, form surfaces, modals, and cart rows',
  },
  derivatives: {
    warmCreamDark: {
      name: 'Warm Cream Dark',
      hex: '#E6E1D3',
      cssVar: '--color-warm-cream-dark',
      token: 'warm-cream-dark',
      usage: 'Subtle hover and divider cream',
    },
    walnutBrownDark: {
      name: 'Deep Forest Dark',
      hex: '#222B1A',
      cssVar: '--color-walnut-brown-dark',
      token: 'walnut-brown-dark',
      usage: 'Footer bottom strip and deep moss contrast',
    },
    forestMossHover: {
      name: 'Forest Moss Hover',
      hex: '#3D4D30',
      cssVar: '--color-forest-moss-hover',
      token: 'forest-moss-hover',
      usage: 'Primary dark moss button hover state',
    },
    amberGlowHover: {
      name: 'Warm Honey Hover',
      hex: '#D9A765',
      cssVar: '--color-amber-glow-hover',
      token: 'amber-glow-hover',
      usage: 'Warm Honey accent button/pill hover state',
    },
    orangeRedHover: {
      name: 'Alert Crimson Hover',
      hex: '#C82700',
      cssVar: '--color-orange-red-hover',
      token: 'orange-red-hover',
      usage: 'Destructive action hover state',
    },
    sageGreenTint: {
      name: 'Soft Matcha Surface',
      hex: '#C9D6A3',
      cssVar: '--color-sage-green-tint',
      token: 'sage-green-tint',
      usage: 'Soft matcha background for featured surfaces and freshness badges',
    },
  },
};

/**
 * Palette-compliant Tailwind styles for all 7 canonical order statuses.
 */
export const ORDER_STATUS_STYLES = {
  Placed: {
    label: 'Placed',
    badgeClass: 'border border-amber-glow/40 bg-warm-cream text-walnut-brown',
    dotClass: 'bg-amber-glow',
  },
  Confirmed: {
    label: 'Confirmed',
    badgeClass: 'border border-amber-glow/50 bg-amber-glow/15 text-walnut-brown',
    dotClass: 'bg-amber-glow',
  },
  Preparing: {
    label: 'Preparing',
    badgeClass: 'border border-amber-glow bg-amber-glow text-walnut-brown',
    dotClass: 'bg-walnut-brown',
  },
  'Ready for Pickup': {
    label: 'Ready for Pickup',
    badgeClass: 'border border-sage-green/50 bg-sage-green-tint text-walnut-brown',
    dotClass: 'bg-sage-green',
  },
  'Out for Delivery': {
    label: 'Out for Delivery',
    badgeClass: 'border border-walnut-brown bg-walnut-brown text-warm-cream',
    dotClass: 'bg-amber-glow',
  },
  Delivered: {
    label: 'Delivered',
    badgeClass: 'border border-sage-green bg-sage-green text-pure-white',
    dotClass: 'bg-pure-white',
  },
  Cancelled: {
    label: 'Cancelled',
    badgeClass: 'border border-orange-red/35 bg-orange-red/10 text-orange-red',
    dotClass: 'bg-orange-red',
  },
};

const DEFAULT_ORDER_STATUS_STYLE = {
  label: 'Unknown',
  badgeClass: 'border border-walnut-brown/20 bg-warm-cream text-walnut-brown',
  dotClass: 'bg-walnut-brown',
};

export function getOrderStatusBadgeClass(status) {
  return (ORDER_STATUS_STYLES[status] || DEFAULT_ORDER_STATUS_STYLE).badgeClass;
}

export function getOrderStatusMeta(status) {
  return ORDER_STATUS_STYLES[status] || {
    ...DEFAULT_ORDER_STATUS_STYLE,
    label: status || DEFAULT_ORDER_STATUS_STYLE.label,
  };
}

/**
 * Palette-compliant Tailwind styles for stock availability states.
 */
export const STOCK_STATUS_STYLES = {
  in_stock: {
    label: 'In Stock',
    badgeClass: 'border border-sage-green/40 bg-sage-green-tint text-walnut-brown',
    dotClass: 'bg-sage-green',
  },
  low_stock: {
    label: 'Low Stock',
    badgeClass: 'border border-amber-glow/50 bg-amber-glow/15 text-walnut-brown',
    dotClass: 'bg-amber-glow',
  },
  out_of_stock: {
    label: 'Out of Stock',
    badgeClass: 'border border-orange-red/35 bg-orange-red/10 text-orange-red',
    dotClass: 'bg-orange-red',
  },
};

export function getStockStatusMeta(stockCount, isAvailable = true, lowStockThreshold = 5) {
  if (!isAvailable || Number(stockCount) <= 0) {
    return STOCK_STATUS_STYLES.out_of_stock;
  }
  if (Number(stockCount) <= lowStockThreshold) {
    return STOCK_STATUS_STYLES.low_stock;
  }
  return STOCK_STATUS_STYLES.in_stock;
}
