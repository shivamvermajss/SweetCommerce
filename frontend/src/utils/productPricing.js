/**
 * Pure pricing & weight-variant helper utilities for Ramesh Sweet Shop products.
 * Supports multi-tier weights (250g, 500g, 1kg) and single-pack boxes with
 * independent owner-configured variant prices (never linearly multiplied).
 */

export function getVariantLabel(variant) {
  return String(variant?.weightLabel || variant?.label || '').trim();
}

export function getVariantStock(variant) {
  const rawStock = variant?.stock ?? variant?.stockCount ?? 0;
  const numericStock = Number(rawStock);
  return Number.isFinite(numericStock) ? Math.max(0, numericStock) : 0;
}

export function isVariantAvailable(variant, masterAvailable = true) {
  if (!variant || masterAvailable === false || variant?.isAvailable === false) {
    return false;
  }
  return getVariantStock(variant) > 0;
}

export function getDefaultWeightVariantIndex(product) {
  const variants = Array.isArray(product?.weightVariants)
    ? product.weightVariants
    : [];
  if (variants.length === 0) {
    return 0;
  }

  const masterAvailable = product?.isAvailable !== false;
  const firstAvailableIdx = variants.findIndex((variant) =>
    isVariantAvailable(variant, masterAvailable)
  );

  return firstAvailableIdx >= 0 ? firstAvailableIdx : 0;
}

export function getDefaultWeightVariant(product) {
  const variants = Array.isArray(product?.weightVariants)
    ? product.weightVariants
    : [];
  if (variants.length === 0) {
    return null;
  }
  return variants[getDefaultWeightVariantIndex(product)] || variants[0] || null;
}

export function getStartingPrice(product) {
  const variants = Array.isArray(product?.weightVariants)
    ? product.weightVariants
    : [];
  if (variants.length === 0) {
    return 0;
  }

  const masterAvailable = product?.isAvailable !== false;
  const availablePrices = variants
    .filter((variant) => isVariantAvailable(variant, masterAvailable))
    .map((variant) => Number(variant?.price))
    .filter((price) => Number.isFinite(price) && price >= 0);

  if (availablePrices.length > 0) {
    return Math.min(...availablePrices);
  }

  const fallbackPrices = variants
    .map((variant) => Number(variant?.price))
    .filter((price) => Number.isFinite(price) && price >= 0);

  return fallbackPrices.length > 0 ? Math.min(...fallbackPrices) : 0;
}

export function calculateLineSubtotal(unitPrice, quantity = 1) {
  const safePrice = Number(unitPrice);
  const safeQuantity = Number(quantity);

  if (!Number.isFinite(safePrice) || safePrice < 0) {
    return 0;
  }
  if (!Number.isFinite(safeQuantity) || safeQuantity < 0) {
    return 0;
  }

  return Math.round(safePrice * safeQuantity * 100) / 100;
}

export function formatWeightTierSummary(variants) {
  if (!Array.isArray(variants) || variants.length === 0) {
    return '';
  }

  return variants
    .map((variant) => getVariantLabel(variant))
    .filter(Boolean)
    .join(' • ');
}

export function findMatchingVariantIndex(variants, weightQuery) {
  if (!Array.isArray(variants) || variants.length === 0 || !weightQuery) {
    return -1;
  }

  const normalizedQuery = String(weightQuery).trim().toLowerCase();
  if (!normalizedQuery) {
    return -1;
  }

  return variants.findIndex(
    (variant) => getVariantLabel(variant).toLowerCase() === normalizedQuery
  );
}
