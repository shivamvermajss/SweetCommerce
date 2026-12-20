/**
 * Versioned, SSR-safe localStorage persistence utilities for Ramesh Sweet Shop's cart.
 * Persists only cart items and deliveryMethod (deliberately omitting unverified
 * coupon rules or server-side pricing settings so totals always recalculate safely).
 */

export const CART_STORAGE_KEY = 'ramesh_sweet_shop_cart_v1';
export const CART_STORAGE_VERSION = 1;
const DEFAULT_MAX_STOCK = 20;

export const DEFAULT_PERSISTED_CART = Object.freeze({
  items: [],
  deliveryMethod: 'home_delivery',
  wasRecovered: false,
});

function createEmptyLoadedCart() {
  return {
    items: [],
    deliveryMethod: 'home_delivery',
    wasRecovered: false,
  };
}

/**
 * Safely returns window.localStorage when running in a browser where storage
 * access is permitted, returning null under SSR or restricted privacy modes.
 */
export function getSafeStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const storage = window.localStorage;
    if (
      !storage ||
      typeof storage.getItem !== 'function' ||
      typeof storage.setItem !== 'function' ||
      typeof storage.removeItem !== 'function'
    ) {
      return null;
    }
    return storage;
  } catch {
    return null;
  }
}

function normalizePersistedDeliveryMethod(method) {
  return String(method || '')
    .trim()
    .toLowerCase() === 'store_pickup'
    ? 'store_pickup'
    : 'home_delivery';
}

function sanitizeStoredImage(rawImage) {
  if (typeof rawImage === 'string') {
    const trimmed = rawImage.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (rawImage && typeof rawImage === 'object' && !Array.isArray(rawImage)) {
    const url = typeof rawImage.url === 'string' ? rawImage.url.trim() : '';
    if (!url) {
      return null;
    }
    return {
      url,
      alt: typeof rawImage.alt === 'string' ? rawImage.alt.trim() : '',
    };
  }

  return null;
}

function parseFiniteNonNegativeNumber(rawVal) {
  if (
    rawVal === '' ||
    rawVal === null ||
    rawVal === undefined ||
    typeof rawVal === 'boolean' ||
    typeof rawVal === 'object'
  ) {
    return null;
  }
  const num = Number(rawVal);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

/**
 * Validates that a raw persisted cart entry contains valid identity strings,
 * a non-negative unitPrice, and a positive integer quantity.
 */
export function isValidStoredCartItem(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return false;
  }

  const productId = typeof raw.productId === 'string' ? raw.productId.trim() : '';
  const slug = typeof raw.slug === 'string' ? raw.slug.trim() : '';
  if (!productId && !slug) {
    return false;
  }

  const weightLabel =
    typeof raw.weightLabel === 'string' ? raw.weightLabel.trim() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!weightLabel || !name) {
    return false;
  }

  const unitPrice = parseFiniteNonNegativeNumber(raw.unitPrice);
  if (unitPrice === null) {
    return false;
  }

  if (
    raw.quantity === '' ||
    raw.quantity === null ||
    raw.quantity === undefined ||
    typeof raw.quantity === 'boolean' ||
    typeof raw.quantity === 'object'
  ) {
    return false;
  }
  const qty = Number(raw.quantity);
  if (!Number.isFinite(qty) || !Number.isInteger(qty) || qty < 1) {
    return false;
  }

  return true;
}

function sanitizeStoredCartItem(raw) {
  if (!isValidStoredCartItem(raw)) {
    return null;
  }

  const productId =
    typeof raw.productId === 'string' ? raw.productId.trim() : '';
  const slug = typeof raw.slug === 'string' ? raw.slug.trim() : '';
  const resolvedId = productId || slug;
  const resolvedSlug = slug || productId;
  const weightLabel = raw.weightLabel.trim();
  const name = raw.name.trim();

  const unitPrice = Math.round(Number(raw.unitPrice) * 100) / 100;
  const parsedOriginal = parseFiniteNonNegativeNumber(raw.originalPrice);
  const originalPrice =
    parsedOriginal !== null && parsedOriginal > unitPrice
      ? Math.round(parsedOriginal * 100) / 100
      : null;

  const rawMax = parseFiniteNonNegativeNumber(raw.maxStock);
  const maxStock =
    rawMax !== null && rawMax >= 1 ? Math.floor(rawMax) : DEFAULT_MAX_STOCK;

  const quantity = Math.min(Math.max(1, Math.floor(Number(raw.quantity))), maxStock);

  const key =
    typeof raw.key === 'string' && raw.key.trim().length > 0
      ? raw.key.trim()
      : `${resolvedId}::${weightLabel}`;

  return {
    key,
    productId: resolvedId,
    variantId: raw.variantId || null,
    slug: resolvedSlug,
    name,
    image: sanitizeStoredImage(raw.image),
    weightLabel,
    unitPrice,
    originalPrice,
    quantity,
    maxStock,
    isAvailable: raw.isAvailable !== false,
  };
}

function deduplicateStoredItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return [];
  }

  const seenKeys = new Set();
  const sanitized = [];

  for (const rawItem of rawItems) {
    const clean = sanitizeStoredCartItem(rawItem);
    if (!clean || seenKeys.has(clean.key)) {
      continue;
    }
    seenKeys.add(clean.key);
    sanitized.push(clean);
  }

  return sanitized;
}

/**
 * Parses and validates raw JSON cart payload text safely without throwing.
 * Shared by initial storage hydration and cross-tab 'storage' event sync.
 */
export function parseStoredCartPayload(rawText) {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    return createEmptyLoadedCart();
  }

  try {
    const parsed = JSON.parse(rawText);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      parsed.version !== CART_STORAGE_VERSION ||
      !Array.isArray(parsed.items)
    ) {
      return createEmptyLoadedCart();
    }

    const items = deduplicateStoredItems(parsed.items);
    const deliveryMethod = normalizePersistedDeliveryMethod(
      parsed.deliveryMethod
    );
    const wasRecovered = items.length > 0 || deliveryMethod === 'store_pickup';

    return {
      items,
      deliveryMethod,
      wasRecovered,
    };
  } catch {
    return createEmptyLoadedCart();
  }
}

/**
 * Reads persisted cart items and deliveryMethod from storage safely.
 * Returns empty defaults on malformed JSON, version mismatch, or inaccessible storage.
 */
export function loadCartFromStorage(storage = getSafeStorage()) {
  if (!storage || typeof storage.getItem !== 'function') {
    return createEmptyLoadedCart();
  }

  try {
    const rawText = storage.getItem(CART_STORAGE_KEY);
    return parseStoredCartPayload(rawText);
  } catch {
    return createEmptyLoadedCart();
  }
}

/**
 * Serializes sanitized cart items and deliveryMethod to storage safely inside try/catch.
 * Intentionally excludes discount rules and pricing options.
 */
export function saveCartToStorage(state = {}, storage = getSafeStorage()) {
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  try {
    const safeItems = deduplicateStoredItems(state?.items);
    const deliveryMethod = normalizePersistedDeliveryMethod(
      state?.deliveryMethod
    );

    const payload = {
      version: CART_STORAGE_VERSION,
      items: safeItems,
      deliveryMethod,
      updatedAt: new Date().toISOString(),
    };

    storage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/**
 * Removes persisted cart storage entry safely inside try/catch.
 */
export function clearCartStorage(storage = getSafeStorage()) {
  if (!storage || typeof storage.removeItem !== 'function') {
    return false;
  }

  try {
    storage.removeItem(CART_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
