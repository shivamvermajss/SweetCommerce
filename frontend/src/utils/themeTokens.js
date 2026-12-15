import { BRAND_COLORS } from './brandConfig.js';

/**
 * Canonical Modern Indian Heritage colour palette specification.
 * Single source of truth for JavaScript components, charts, and documentation.
 */
export const COLOR_PALETTE = {
  warmCream: {
    name: 'Warm Cream',
    hex: BRAND_COLORS.warmCream,
    cssVar: '--color-warm-cream',
    token: 'warm-cream',
    role: 'Primary Background',
    usage: 'Primary page background and warm heritage canvas',
  },
  walnutBrown: {
    name: 'Walnut Brown',
    hex: BRAND_COLORS.walnutBrown,
    cssVar: '--color-walnut-brown',
    token: 'walnut-brown',
    role: 'Primary Text & Dark Surfaces',
    usage: 'Primary text, headings, dark footer, admin sidebar, and borders',
  },
  sageGreen: {
    name: 'Sage Green',
    hex: BRAND_COLORS.sageGreen,
    cssVar: '--color-sage-green',
    token: 'sage-green',
    role: 'Secondary & Freshness Accent',
    usage: 'Secondary UI sections, freshness/veg badges, delivered/positive states',
  },
  amberGlow: {
    name: 'Amber Glow',
    hex: BRAND_COLORS.amberGlow,
    cssVar: '--color-amber-glow',
    token: 'amber-glow',
    role: 'Brand Highlight & Primary CTA',
    usage: 'Primary buttons, active highlights, festive warmth, and focus rings',
  },
  orangeRed: {
    name: 'Orange Red',
    hex: BRAND_COLORS.orangeRed,
    cssVar: '--color-orange-red',
    token: 'orange-red',
    role: 'Urgent CTA & Alert Accent',
    usage: 'Selective important CTAs, urgent offers, and low/out-of-stock alerts',
  },
  pureWhite: {
    name: 'White',
    hex: BRAND_COLORS.pureWhite,
    cssVar: '--color-pure-white',
    token: 'pure-white',
    role: 'Card & Container Surface',
    usage: 'Product cards, form surfaces, modals, and content containers',
  },
  derivatives: {
    warmCreamDark: {
      name: 'Warm Cream Dark',
      hex: '#E5D8C0',
      cssVar: '--color-warm-cream-dark',
      token: 'warm-cream-dark',
      usage: 'Subtle hover and divider cream',
    },
    walnutBrownDark: {
      name: 'Walnut Brown Dark',
      hex: '#432D1F',
      cssVar: '--color-walnut-brown-dark',
      token: 'walnut-brown-dark',
      usage: 'Deep walnut hover and footer contrast',
    },
    amberGlowHover: {
      name: 'Amber Glow Hover',
      hex: '#BD7318',
      cssVar: '--color-amber-glow-hover',
      token: 'amber-glow-hover',
      usage: 'Primary Amber Glow button hover state',
    },
    orangeRedHover: {
      name: 'Orange Red Hover',
      hex: '#C82700',
      cssVar: '--color-orange-red-hover',
      token: 'orange-red-hover',
      usage: 'Urgent Orange Red CTA hover state',
    },
    sageGreenTint: {
      name: 'Sage Green Tint',
      hex: '#EFF4EB',
      cssVar: '--color-sage-green-tint',
      token: 'sage-green-tint',
      usage: 'Soft sage background for freshness sections and badges',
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
    badgeClass: 'border border-amber-glow bg-amber-glow text-pure-white',
    dotClass: 'bg-pure-white',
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
