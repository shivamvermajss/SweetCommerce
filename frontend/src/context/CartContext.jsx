import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateCartTotals } from '../utils/cartPricing.js';
import {
  CART_STORAGE_KEY,
  clearCartStorage,
  loadCartFromStorage,
  parseStoredCartPayload,
  saveCartToStorage,
} from '../utils/cartStorage.js';
import {
  reconcileCartWithCatalog,
  validateCartAgainstCatalog,
} from '../utils/cartValidation.js';
import { PLACEHOLDER_PRODUCTS } from '../utils/placeholderCatalog.js';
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

/**
 * Parses an explicit quantity input, allowing exact 0 (for removal) or positive
 * integers while rejecting non-numeric, NaN, infinite, or negative inputs.
 */
export function parseValidQuantityInput(rawQuantity) {
  if (
    rawQuantity === '' ||
    rawQuantity === null ||
    rawQuantity === undefined ||
    typeof rawQuantity === 'boolean' ||
    typeof rawQuantity === 'object'
  ) {
    return null;
  }

  const numericQty = Number(rawQuantity);
  if (!Number.isFinite(numericQty) || numericQty < 0) {
    return null;
  }

  if (numericQty > 0 && numericQty < 1) {
    return null;
  }

  return Math.floor(numericQty);
}

/**
 * Pure state-transition helper for updating a cart line item's quantity.
 * Clamps positive quantities to 1..maxStock and removes cleanly when 0.
 */
export function applyUpdateCartItemQuantity(prevItems, keyOrItem, quantity) {
  const safeList = Array.isArray(prevItems) ? prevItems : [];
  const targetKey = resolveKeyArg(keyOrItem);
  const parsedQty = parseValidQuantityInput(quantity);

  if (!targetKey || parsedQty === null) {
    return {
      nextItems: safeList,
      updated: false,
      clamped: false,
      removed: false,
      item: null,
    };
  }

  const existingItem = safeList.find((item) => item.key === targetKey);
  if (!existingItem) {
    return {
      nextItems: safeList,
      updated: false,
      clamped: false,
      removed: false,
      item: null,
    };
  }

  if (parsedQty === 0) {
    return {
      nextItems: safeList.filter((item) => item.key !== targetKey),
      updated: true,
      clamped: false,
      removed: true,
      item: existingItem,
    };
  }

  const resolvedMax = Math.max(
    1,
    Math.floor(Number(existingItem.maxStock) || DEFAULT_MAX_STOCK)
  );
  const clampedQty = clampQuantity(parsedQty, resolvedMax);
  const wasClamped = parsedQty > resolvedMax;
  const updatedItem =
    clampedQty === existingItem.quantity
      ? existingItem
      : { ...existingItem, quantity: clampedQty };

  return {
    nextItems:
      updatedItem === existingItem
        ? safeList
        : safeList.map((item) => (item.key === targetKey ? updatedItem : item)),
    updated: true,
    clamped: wasClamped,
    removed: false,
    item: updatedItem,
  };
}

/**
 * Pure state-transition helper for incrementing an item by 1 (clamped to maxStock).
 */
export function applyIncrementCartItem(prevItems, keyOrItem) {
  const safeList = Array.isArray(prevItems) ? prevItems : [];
  const targetKey = resolveKeyArg(keyOrItem);
  const existingItem = targetKey
    ? safeList.find((item) => item.key === targetKey)
    : null;

  if (!existingItem) {
    return {
      nextItems: safeList,
      updated: false,
      clamped: false,
      item: null,
    };
  }

  const resolvedMax = Math.max(
    1,
    Math.floor(Number(existingItem.maxStock) || DEFAULT_MAX_STOCK)
  );
  const currentQty = clampQuantity(existingItem.quantity, resolvedMax);
  const desiredQty = currentQty + 1;

  if (desiredQty > resolvedMax) {
    return {
      nextItems: safeList,
      updated: true,
      clamped: true,
      item: existingItem,
    };
  }

  const updatedItem = { ...existingItem, quantity: desiredQty };
  return {
    nextItems: safeList.map((item) =>
      item.key === targetKey ? updatedItem : item
    ),
    updated: true,
    clamped: false,
    item: updatedItem,
  };
}

/**
 * Pure state-transition helper for decrementing an item by 1 (removing if <= 0).
 */
export function applyDecrementCartItem(prevItems, keyOrItem) {
  const safeList = Array.isArray(prevItems) ? prevItems : [];
  const targetKey = resolveKeyArg(keyOrItem);
  const existingItem = targetKey
    ? safeList.find((item) => item.key === targetKey)
    : null;

  if (!existingItem) {
    return {
      nextItems: safeList,
      updated: false,
      removed: false,
      item: null,
    };
  }

  const nextQty = (Number(existingItem.quantity) || 1) - 1;
  return applyUpdateCartItemQuantity(safeList, targetKey, Math.max(0, nextQty));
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

function normalizeDeliveryMethodOption(method) {
  return String(method || 'home_delivery')
    .trim()
    .toLowerCase() === 'store_pickup'
    ? 'store_pickup'
    : 'home_delivery';
}

function normalizeDiscountRuleInput(rule) {
  if (!rule || typeof rule !== 'object') {
    return null;
  }
  const type = String(rule.type || '')
    .trim()
    .toLowerCase();
  const value = Number(rule.value);
  if ((type !== 'percentage' && type !== 'fixed') || !Number.isFinite(value) || value <= 0) {
    return null;
  }
  return {
    code: rule.code ? String(rule.code).trim().toUpperCase() : '',
    type,
    value,
    maxDiscount:
      rule.maxDiscount !== undefined && rule.maxDiscount !== null && Number.isFinite(Number(rule.maxDiscount))
        ? Number(rule.maxDiscount)
        : null,
    minOrderAmount:
      rule.minOrderAmount !== undefined && rule.minOrderAmount !== null && Number.isFinite(Number(rule.minOrderAmount))
        ? Number(rule.minOrderAmount)
        : null,
  };
}

/**
 * Global Shopping Cart Provider managing cart items, quantities, pricing estimates,
 * versioned localStorage persistence, and cross-tab storage synchronization.
 */
export function CartProvider({
  children,
  initialItems,
  initialDeliveryMethod,
  initialDiscountRule = null,
  initialPricingOptions = {},
  catalogProducts = PLACEHOLDER_PRODUCTS,
}) {
  const hasExplicitInitialItems = initialItems !== undefined;
  const hasExplicitInitialDelivery = initialDeliveryMethod !== undefined;

  const [initialHydration] = useState(() =>
    !hasExplicitInitialItems || !hasExplicitInitialDelivery
      ? loadCartFromStorage()
      : null
  );

  const [items, setItems] = useState(() => {
    if (hasExplicitInitialItems) {
      return Array.isArray(initialItems)
        ? initialItems.map(normalizeCartItemPayload).filter(Boolean)
        : [];
    }
    return Array.isArray(initialHydration?.items)
      ? initialHydration.items
      : [];
  });
  const [deliveryMethod, setDeliveryMethodState] = useState(() =>
    normalizeDeliveryMethodOption(
      hasExplicitInitialDelivery
        ? initialDeliveryMethod
        : initialHydration?.deliveryMethod
    )
  );
  const [discountRule, setDiscountRuleState] = useState(() =>
    normalizeDiscountRuleInput(initialDiscountRule)
  );
  const [pricingOptions, setPricingOptions] = useState(() => ({
    deliveryCharge: null,
    freeDeliveryThreshold: null,
    ...(initialPricingOptions && typeof initialPricingOptions === 'object'
      ? initialPricingOptions
      : {}),
  }));
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const skipNextStorageWriteRef = useRef(false);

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
    const preview = applyUpdateCartItemQuantity(
      itemsRef.current,
      keyOrItem,
      quantity
    );
    if (!preview.updated) {
      return { updated: false, clamped: false, removed: false };
    }

    itemsRef.current = preview.nextItems;
    setItems(
      (prevItems) =>
        applyUpdateCartItemQuantity(prevItems, keyOrItem, quantity).nextItems
    );

    return {
      updated: true,
      clamped: preview.clamped,
      removed: preview.removed,
    };
  }, []);

  const incrementItem = useCallback((keyOrItem) => {
    const preview = applyIncrementCartItem(itemsRef.current, keyOrItem);
    if (!preview.updated) {
      return { updated: false, clamped: false };
    }

    itemsRef.current = preview.nextItems;
    setItems(
      (prevItems) => applyIncrementCartItem(prevItems, keyOrItem).nextItems
    );

    return { updated: true, clamped: preview.clamped };
  }, []);

  const decrementItem = useCallback((keyOrItem) => {
    const preview = applyDecrementCartItem(itemsRef.current, keyOrItem);
    if (!preview.updated) {
      return { updated: false, removed: false };
    }

    itemsRef.current = preview.nextItems;
    setItems(
      (prevItems) => applyDecrementCartItem(prevItems, keyOrItem).nextItems
    );

    return { updated: true, removed: preview.removed };
  }, []);

  const removeItem = useCallback((keyOrItem) => {
    const targetKey = resolveKeyArg(keyOrItem);
    if (!targetKey) {
      return;
    }

    setItems((prevItems) => {
      const next = prevItems.filter((item) => item.key !== targetKey);
      itemsRef.current = next;
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    skipNextStorageWriteRef.current = true;
    clearCartStorage();
    itemsRef.current = [];
    setItems([]);
    setDiscountRuleState(null);
  }, []);

  // Persist cart items and deliveryMethod cleanly to localStorage
  useEffect(() => {
    if (skipNextStorageWriteRef.current) {
      skipNextStorageWriteRef.current = false;
      return;
    }

    if (hasExplicitInitialItems) {
      return;
    }

    saveCartToStorage({ items, deliveryMethod });
  }, [items, deliveryMethod, hasExplicitInitialItems]);

  // Synchronize cart mutations and clears across open browser tabs
  useEffect(() => {
    if (typeof window === 'undefined' || hasExplicitInitialItems) {
      return undefined;
    }

    const handleStorageSync = (event) => {
      if (!event) {
        return;
      }

      if (event.key !== null && event.key !== CART_STORAGE_KEY) {
        return;
      }

      skipNextStorageWriteRef.current = true;

      if (event.key === null || event.newValue === null) {
        itemsRef.current = [];
        setItems([]);
        setDiscountRuleState(null);
        if (event.key === null) {
          setDeliveryMethodState('home_delivery');
        }
        return;
      }

      const synced = parseStoredCartPayload(event.newValue);
      itemsRef.current = synced.items;
      setItems(synced.items);
      setDeliveryMethodState(synced.deliveryMethod);
    };

    window.addEventListener('storage', handleStorageSync);
    return () => {
      window.removeEventListener('storage', handleStorageSync);
    };
  }, [hasExplicitInitialItems]);

  const setDeliveryMethod = useCallback((method) => {
    setDeliveryMethodState(normalizeDeliveryMethodOption(method));
  }, []);

  const applyDiscount = useCallback((rule) => {
    setDiscountRuleState(normalizeDiscountRuleInput(rule));
  }, []);

  const clearDiscount = useCallback(() => {
    setDiscountRuleState(null);
  }, []);

  const totalItemsCount = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0),
    [items]
  );

  const uniqueItemsCount = items.length;

  const pricing = useMemo(
    () =>
      calculateCartTotals(items, {
        ...pricingOptions,
        deliveryMethod,
        discountRule,
      }),
    [items, pricingOptions, deliveryMethod, discountRule]
  );

  const resolvedCatalog = useMemo(
    () =>
      Array.isArray(catalogProducts) ? catalogProducts : PLACEHOLDER_PRODUCTS,
    [catalogProducts]
  );

  const validation = useMemo(
    () => validateCartAgainstCatalog(items, resolvedCatalog),
    [items, resolvedCatalog]
  );

  const syncCartWithCatalog = useCallback(() => {
    const beforeItems = itemsRef.current;
    const afterItems = reconcileCartWithCatalog(beforeItems, resolvedCatalog);
    itemsRef.current = afterItems;
    setItems((prevItems) =>
      reconcileCartWithCatalog(prevItems, resolvedCatalog)
    );

    return {
      synced: true,
      previousCount: beforeItems.length,
      nextCount: afterItems.length,
      removedCount: Math.max(0, beforeItems.length - afterItems.length),
    };
  }, [resolvedCatalog]);

  const acceptUpdatedPrices = useCallback(() => {
    const afterItems = reconcileCartWithCatalog(
      itemsRef.current,
      resolvedCatalog,
      { priceOnly: true }
    );
    itemsRef.current = afterItems;
    setItems((prevItems) =>
      reconcileCartWithCatalog(prevItems, resolvedCatalog, { priceOnly: true })
    );
    return { updated: true };
  }, [resolvedCatalog]);

  const value = useMemo(
    () => ({
      items,
      totalItemsCount,
      uniqueItemsCount,
      pricing,
      validation,
      deliveryMethod,
      discountRule,
      pricingOptions,
      addItem,
      updateItemQuantity,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      syncCartWithCatalog,
      acceptUpdatedPrices,
      setDeliveryMethod,
      applyDiscount,
      clearDiscount,
      setPricingOptions,
    }),
    [
      items,
      totalItemsCount,
      uniqueItemsCount,
      pricing,
      validation,
      deliveryMethod,
      discountRule,
      pricingOptions,
      addItem,
      updateItemQuantity,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      syncCartWithCatalog,
      acceptUpdatedPrices,
      setDeliveryMethod,
      applyDiscount,
      clearDiscount,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default CartProvider;
