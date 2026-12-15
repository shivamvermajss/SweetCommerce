/**
 * Canonical Modern Indian Heritage typography system configuration.
 * Uses strictly two font families: Playfair Display (headings) and Inter (body/UI/prices).
 */

export const FONT_FAMILIES = {
  display: {
    name: 'Playfair Display',
    cssVar: '--font-display',
    stack: '"Playfair Display", Georgia, serif',
    weights: [500, 600, 700],
    italicWeights: [500],
    usage: 'Hero titles, section headings, card/product headings, and heritage accents',
  },
  sans: {
    name: 'Inter',
    cssVar: '--font-sans',
    stack: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    weights: [400, 500, 600, 700],
    usage: 'Body copy, navigation, form controls, buttons, badges, and tabular INR prices',
  },
};

export const TYPOGRAPHY_CLASSES = {
  heroTitle: 'heading-hero',
  sectionTitle: 'heading-section',
  cardTitle: 'heading-card',
  eyebrow: 'eyebrow-label',
  bodyLead: 'body-lead',
  bodyText: 'body-default',
  buttonLabel: 'btn-text',
  priceFigure: 'price-tabular',
};

const TYPOGRAPHY = {
  FONT_FAMILIES,
  TYPOGRAPHY_CLASSES,
};

export default TYPOGRAPHY;
