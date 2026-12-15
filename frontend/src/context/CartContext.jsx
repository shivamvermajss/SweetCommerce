import { createContext, useCallback, useMemo, useState } from 'react';
import {
  getVariantLabel,
  getVariantStock,
} from '../utils/productPricing.js';

export const CartContext = createContext(null);

const DEFAULT_MAX_STOCK = 20;

/**
 * Builds the composite cart line-item key from product ID/slug and weight variant.
 * Different pack weights (e.g. 250g vs 500g) remain distinct line items.
 */
export function buildCartItemKey(productIdOrSlug, weightLabel) {
  const baseId = String(productIdOrSlug || '').trim();
  const weight = String(weightLabel || 'Standard').trim() || 'Standard';
  return `${baseId}::${weight}`;
}

function clampQuantity(quantity, maxStock = DEFAULT_MAX_STOCK) {
  const safeMax = Math.max(1, Math.floor(Number(maxStock) || DEFAULT_MAX_STOCK));
  const parsed = Math.floor(Number(quantity));
  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }
  return Math.min(parsed, safeMax);
}

function resolveKeyArg(keyOrItem) {
  if (typeof keyOrItem === 'object' && keyOrItem !== null) {
    return String(keyOrItem.key || '').trim();
  }
  return String(keyOrItem || '').trim();
}

function resolveMaxStock(itemPayload, variant) {
  const explicitMax = Number(itemPayload?.maxStock);
  if (
    itemPayload?.maxStock !== undefined &&
    itemPayload?.maxStock !== null &&
    Number.isFinite(explicitMax)
  ) {
    return Math.max(1, Math.floor(explicitMax));
  }

  if (
    variant &&
    (variant.stock !== undefined || variant.stockCount !== undefined)
  ) {
    const variantStock = getVariantStock(variant);
    return variantStock > 0 ? variantStock : 1;
  }

  return DEFAULT_MAX_STOCK;
}

/**
 * Normalizes both flat cart payloads (e.g. from useCartFeedback) and nested
 * { product, variant } payloads into a consistent cart line-item record.
 */
export function normalizeCartItemPayload(itemPayload) {
  if (!itemPayload || typeof itemPayload !== 'object') {
    return null;
  }

  const product =
    itemPayload.product && typeof itemPayload.product === 'object'
      ? itemPayload.product
      : null;
  const variant =
    itemPayload.variant && typeof itemPayload.variant === 'object'
      ? itemPayload.variant
      : null;

  const productId = String(
    itemPayload.productId ||
      product?._id ||
      product?.id ||
      itemPayload.slug ||
      product?.slug ||
      ''
  ).trim();

  const slug = String(
    itemPayload.slug || product?.slug || productId
  ).trim();

  if (!productId && !slug) {
    return null;
  }

  const weightLabel =
    String(
      itemPayload.weightLabel || getVariantLabel(variant) || 'Standard'
    ).trim() || 'Standard';

  const key =
    String(
      itemPayload.key || buildCartItemKey(productId || slug, weightLabel)
    ).trim();

  const rawHasStockField =
    variant && (variant.stock !== undefined || variant.stockCount !== undefined);
  const rawVariantStock = rawHasStockField ? getVariantStock(variant) : null;

  const isAvailable =
    itemPayload.isAvailable !== false &&
    product?.isAvailable !== false &&
    variant?.isAvailable !== false &&
    (rawVariantStock === null || rawVariantStock > 0);

  const parsedUnitPrice = Number(
    itemPayload.unitPrice ?? itemPayload.price ?? variant?.price ?? 0
  );
  const unitPrice =
    Number.isFinite(parsedUnitPrice) && parsedUnitPrice >= 0
      ? Math.round(parsedUnitPrice * 100) / 100
      : 0;

  const parsedOriginalPrice = Number(
    itemPayload.originalPrice ?? variant?.originalPrice ?? product?.originalPrice
  );
  const originalPrice =
    Number.isFinite(parsedOriginalPrice) && parsedOriginalPrice > unitPrice
      ? Math.round(parsedOriginalPrice * 100) / 100
      : null;

  const maxStock = resolveMaxStock(itemPayload, variant);
  const quantity = clampQuantity(itemPayload.quantity ?? 1, maxStock);

  const image =
    itemPayload.image ??
    (Array.isArray(product?.images) ? product.images[0] : null) ??
    null;

  return {
    key,
    productId: productId || slug,
    variantId: itemPayload.variantId || variant?._id || variant?.id || null,
    slug: slug || productId,
    name: String(itemPayload.name || product?.name || 'Traditional Sweet').trim(),
    image,
    weightLabel,
    unitPrice,
    originalPrice,
    quantity,
    maxStock,
    isAvailable,
  };
}

/**
 * Global Shopping Cart Provider managing in-memory cart items across routes
 * and layouts (localStorage persistence will be added in Sub-phase 07.5).
 */
export function CartProvider({ children, initialItems = [] }) {
  const [items, setItems] = useState(() =>
    Array.isArray(initialItems)
      ? initialItems.map(normalizeCartItemPayload).filter(Boolean)
      : []
  );

  const addItem = useCallback((itemPayload) => {
    const normalized = normalizeCartItemPayload(itemPayload);
    if (!normalized || normalized.isAvailable === false) {
      return;
    }

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) => item.key === normalized.key
      );

      if (existingIndex === -1) {
        return [...prevItems, normalized];
      }

      return prevItems.map((existingItem, index) => {
        if (index !== existingIndex) {
          return existingItem;
        }
        const resolvedMaxStock = normalized.maxStock || existingItem.maxStock;
        return {
          ...existingItem,
          ...normalized,
          maxStock: resolvedMaxStock,
          quantity: clampQuantity(
            existingItem.quantity + normalized.quantity,
            resolvedMaxStock
          ),
        };
      });
    });
  }, []);

  const updateItemQuantity = useCallback((keyOrItem, quantity) => {
    const targetKey = resolveKeyArg(keyOrItem);
    if (!targetKey) {
      return;
    }

    const numericQty = Number(quantity);
    if (!Number.isFinite(numericQty) || numericQty <= 0) {
      setItems((prevItems) =>
        prevItems.filter((item) => item.key !== targetKey)
      );
      return;
    }

    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.key !== targetKey) {
          return item;
        }
        const clampedQty = clampQuantity(numericQty, item.maxStock);
        return clampedQty === item.quantity
          ? item
          : { ...item, quantity: clampedQty };
      })
    );
  }, []);

  const removeItem = useCallback((keyOrItem) => {
    const targetKey = resolveKeyArg(keyOrItem);
    if (!targetKey) {
      return;
    }

    setItems((prevItems) => prevItems.filter((item) => item.key !== targetKey));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItemsCount = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0),
    [items]
  );

  const uniqueItemsCount = items.length;

  const value = useMemo(
    () => ({
      items,
      totalItemsCount,
      uniqueItemsCount,
      addItem,
      updateItemQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItemsCount,
      uniqueItemsCount,
      addItem,
      updateItemQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default CartProvider;
