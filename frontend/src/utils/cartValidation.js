import { roundCurrency } from './cartPricing.js';
import { PLACEHOLDER_PRODUCTS } from './placeholderCatalog.js';
import {
  getVariantLabel,
  getVariantStock,
  isVariantAvailable,
} from './productPricing.js';
import { formatINR } from './uiHelpers.js';

/**
 * Canonical client-side cart validation codes evaluated against live/current catalog data.
 * Server-side validation still runs as final source of truth prior to order creation.
 */
export const CART_ISSUE_CODES = Object.freeze({
  PRODUCT_NOT_FOUND: 'PRODUCT_NOT_FOUND',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  VARIANT_UNAVAILABLE: 'VARIANT_UNAVAILABLE',
  INVALID_QUANTITY: 'INVALID_QUANTITY',
  EXCEEDS_STOCK: 'EXCEEDS_STOCK',
  PRICE_CHANGED: 'PRICE_CHANGED',
});

function resolveItemValidationKey(item) {
  if (item?.key) {
    return String(item.key).trim();
  }
  const base = String(item?.productId || item?.slug || '').trim();
  const weight = String(item?.weightLabel || item?.variantId || 'Standard').trim();
  return `${base}::${weight}`;
}

export function findCatalogProduct(item, catalogProducts = PLACEHOLDER_PRODUCTS) {
  if (!item || !Array.isArray(catalogProducts) || catalogProducts.length === 0) {
    return null;
  }

  const itemProductId = String(item.productId || item.product?._id || item.product?.id || '')
    .trim()
    .toLowerCase();
  const itemSlug = String(item.slug || item.product?.slug || '')
    .trim()
    .toLowerCase();

  return (
    catalogProducts.find((product) => {
      if (!product || typeof product !== 'object') {
        return false;
      }
      const prodId = String(product._id || product.id || '').trim().toLowerCase();
      const prodSlug = String(product.slug || '').trim().toLowerCase();

      if (itemProductId && prodId && itemProductId === prodId) {
        return true;
      }
      if (itemSlug && prodSlug && itemSlug === prodSlug) {
        return true;
      }
      return false;
    }) || null
  );
}

export function findCatalogVariant(product, item) {
  const variants = Array.isArray(product?.weightVariants)
    ? product.weightVariants
    : [];
  if (variants.length === 0 || !item) {
    return null;
  }

  const itemVariantId = String(item.variantId || '').trim().toLowerCase();
  const itemWeightLabel = String(item.weightLabel || '').trim().toLowerCase();

  if (itemVariantId) {
    const byId = variants.find((variant) => {
      const varId = String(variant?._id || variant?.id || '').trim().toLowerCase();
      const varSku = String(variant?.sku || '').trim().toLowerCase();
      return (varId && varId === itemVariantId) || (varSku && varSku === itemVariantId);
    });
    if (byId) {
      return byId;
    }
  }

  if (itemWeightLabel) {
    return (
      variants.find(
        (variant) => getVariantLabel(variant).toLowerCase() === itemWeightLabel
      ) || null
    );
  }

  return null;
}

function isPositiveIntegerQuantity(rawQty) {
  if (
    rawQty === '' ||
    rawQty === null ||
    rawQty === undefined ||
    typeof rawQty === 'boolean' ||
    typeof rawQty === 'object'
  ) {
    return false;
  }
  const num = Number(rawQty);
  return Number.isFinite(num) && Number.isInteger(num) && num >= 1;
}

function validateSingleCartItem(item, catalogProducts) {
  const issues = [];
  const hasValidQty = isPositiveIntegerQuantity(item?.quantity);
  const numericQty = hasValidQty ? Number(item.quantity) : 0;

  if (!hasValidQty) {
    issues.push({
      code: CART_ISSUE_CODES.INVALID_QUANTITY,
      severity: 'blocking',
      message: 'Quantity must be at least 1 pack.',
      currentPrice: null,
      maxStock: Number.isFinite(Number(item?.maxStock)) ? Math.max(1, Math.floor(Number(item.maxStock))) : 20,
      suggestedQuantity: 1,
    });
  }

  const product = findCatalogProduct(item, catalogProducts);
  if (!product) {
    issues.push({
      code: CART_ISSUE_CODES.PRODUCT_NOT_FOUND,
      severity: 'blocking',
      message: 'This sweet is no longer available in the current catalogue.',
      currentPrice: null,
      maxStock: 0,
    });
    return { issues, product: null, variant: null, isAvailableForOrder: false };
  }

  const variants = Array.isArray(product.weightVariants)
    ? product.weightVariants
    : [];
  const variant = findCatalogVariant(product, item);
  const masterAvailable = product.isAvailable !== false;
  const anyVariantInStock =
    variants.length > 0 &&
    variants.some((entry) => isVariantAvailable(entry, masterAvailable));

  if (!masterAvailable || !anyVariantInStock) {
    issues.push({
      code: CART_ISSUE_CODES.OUT_OF_STOCK,
      severity: 'blocking',
      message: `${product.name || 'This item'} is currently out of stock.`,
      currentPrice: variant ? roundCurrency(variant.price) : null,
      maxStock: 0,
    });
    return { issues, product, variant, isAvailableForOrder: false };
  }

  if (!variant || variant.isAvailable === false) {
    const labelText = item?.weightLabel ? ` (${item.weightLabel})` : '';
    issues.push({
      code: CART_ISSUE_CODES.VARIANT_UNAVAILABLE,
      severity: 'blocking',
      message: `Selected pack size${labelText} is currently unavailable.`,
      currentPrice: null,
      maxStock: 0,
    });
    return { issues, product, variant: variant || null, isAvailableForOrder: false };
  }

  const liveStock = getVariantStock(variant);
  const livePrice = roundCurrency(variant.price);

  if (liveStock <= 0) {
    issues.push({
      code: CART_ISSUE_CODES.OUT_OF_STOCK,
      severity: 'blocking',
      message: `${item?.weightLabel || 'Selected pack'} is currently out of stock.`,
      currentPrice: livePrice,
      maxStock: 0,
    });
    return { issues, product, variant, isAvailableForOrder: false };
  }

  if (hasValidQty && numericQty > liveStock) {
    issues.push({
      code: CART_ISSUE_CODES.EXCEEDS_STOCK,
      severity: 'blocking',
      message: `Only ${liveStock} ${liveStock === 1 ? 'pack' : 'packs'} available.`,
      currentPrice: livePrice,
      maxStock: liveStock,
      suggestedQuantity: liveStock,
    });
  }

  const storedPrice = roundCurrency(item?.unitPrice);
  if (
    Number.isFinite(livePrice) &&
    livePrice >= 0 &&
    Math.abs(storedPrice - livePrice) >= 0.01
  ) {
    issues.push({
      code: CART_ISSUE_CODES.PRICE_CHANGED,
      severity: 'warning',
      message: `Price updated: ${formatINR(storedPrice)} → ${formatINR(livePrice)}`,
      previousPrice: storedPrice,
      currentPrice: livePrice,
      maxStock: liveStock,
    });
  }

  return { issues, product, variant, isAvailableForOrder: true };
}

/**
 * Validates all cart items against current catalog entries for availability,
 * variant presence, stock bounds, quantity validity, and price drift.
 */
export function validateCartAgainstCatalog(
  items,
  catalogProducts = PLACEHOLDER_PRODUCTS
) {
  const safeItems = Array.isArray(items) ? items : [];
  const safeCatalog = Array.isArray(catalogProducts)
    ? catalogProducts
    : PLACEHOLDER_PRODUCTS;

  const issuesByKey = {};
  let blockingCount = 0;
  let warningCount = 0;
  let hasPriceChanges = false;

  for (const item of safeItems) {
    if (!item || typeof item !== 'object') {
      continue;
    }

    const itemKey = resolveItemValidationKey(item);
    const { issues } = validateSingleCartItem(item, safeCatalog);

    if (issues.length > 0) {
      issuesByKey[itemKey] = issues;
      for (const issue of issues) {
        if (issue.severity === 'blocking') {
          blockingCount += 1;
        } else {
          warningCount += 1;
        }
        if (issue.code === CART_ISSUE_CODES.PRICE_CHANGED) {
          hasPriceChanges = true;
        }
      }
    }
  }

  const hasBlockingIssues = blockingCount > 0;

  return {
    isValid: !hasBlockingIssues,
    hasBlockingIssues,
    hasPriceChanges,
    issuesByKey,
    blockingCount,
    warningCount,
  };
}

function resolveVariantSnapshot(variant) {
  const livePrice = roundCurrency(variant.price);
  const rawOriginal = Number(variant.originalPrice);
  const originalPrice =
    Number.isFinite(rawOriginal) && rawOriginal > livePrice
      ? roundCurrency(rawOriginal)
      : null;

  return {
    livePrice,
    originalPrice,
    liveStock: getVariantStock(variant),
  };
}

/**
 * Reconciles cart items against current catalog products:
 * - Syncs changed prices to live variant prices
 * - Clamps quantities exceeding live stock down to available maxStock (and repairs invalid qty -> 1)
 * - Removes unavailable, out-of-stock, or removed items (unless priceOnly is true)
 */
export function reconcileCartWithCatalog(
  items,
  catalogProducts = PLACEHOLDER_PRODUCTS,
  { priceOnly = false } = {}
) {
  const safeItems = Array.isArray(items) ? items : [];
  const safeCatalog = Array.isArray(catalogProducts)
    ? catalogProducts
    : PLACEHOLDER_PRODUCTS;

  const reconciled = [];

  for (const item of safeItems) {
    if (!item || typeof item !== 'object') {
      continue;
    }

    const product = findCatalogProduct(item, safeCatalog);
    const variant = product ? findCatalogVariant(product, item) : null;
    const masterAvailable = product ? product.isAvailable !== false : false;
    const variantAvailable =
      Boolean(product) &&
      Boolean(variant) &&
      isVariantAvailable(variant, masterAvailable);

    if (priceOnly) {
      if (variantAvailable) {
        const snapshot = resolveVariantSnapshot(variant);
        reconciled.push({
          ...item,
          unitPrice: snapshot.livePrice,
          originalPrice: snapshot.originalPrice,
          maxStock: snapshot.liveStock,
        });
      } else {
        reconciled.push(item);
      }
      continue;
    }

    if (!variantAvailable) {
      continue;
    }

    const snapshot = resolveVariantSnapshot(variant);
    const validQty = isPositiveIntegerQuantity(item.quantity)
      ? Number(item.quantity)
      : 1;
    const clampedQuantity = Math.min(Math.max(1, validQty), snapshot.liveStock);

    reconciled.push({
      ...item,
      productId: String(product._id || product.id || item.productId || product.slug),
      variantId: variant._id || variant.id || item.variantId || null,
      slug: String(product.slug || item.slug || ''),
      name: String(product.name || item.name || 'Traditional Sweet'),
      weightLabel: getVariantLabel(variant) || item.weightLabel,
      unitPrice: snapshot.livePrice,
      originalPrice: snapshot.originalPrice,
      quantity: clampedQuantity,
      maxStock: snapshot.liveStock,
      isAvailable: true,
    });
  }

  return reconciled;
}
