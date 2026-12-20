import { calculateLineSubtotal } from './productPricing.js';

/**
 * Pure, rounding-safe cart price calculation helpers for Ramesh Sweet Shop.
 * All totals computed here are client-side estimates that must be re-validated
 * on the backend before final order creation.
 */

/**
 * Rounds a currency value safely to 2 decimal places (paise precision)
 * to prevent IEEE-754 floating-point drift.
 */
export function roundCurrency(amount) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) {
    return 0;
  }

  const epsilonOffset =
    numericAmount >= 0 ? Number.EPSILON : -Number.EPSILON;
  return Math.round((numericAmount + epsilonOffset) * 100) / 100;
}

/**
 * Converts a currency figure to integer paise for drift-free addition/subtraction.
 */
function toPaise(amount) {
  return Math.round(roundCurrency(amount) * 100);
}

/**
 * Calculates an individual cart line item's subtotal (unitPrice * quantity).
 * Returns 0 on missing or invalid item values.
 */
export function calculateItemSubtotal(item) {
  if (!item || typeof item !== 'object') {
    return 0;
  }

  const rawPrice = item.unitPrice ?? item.variant?.price ?? item.price;
  const rawQuantity = item.quantity;

  if (
    rawPrice === '' ||
    rawPrice === null ||
    rawPrice === undefined ||
    typeof rawPrice === 'boolean' ||
    typeof rawPrice === 'object' ||
    rawQuantity === '' ||
    rawQuantity === null ||
    rawQuantity === undefined ||
    typeof rawQuantity === 'boolean' ||
    typeof rawQuantity === 'object'
  ) {
    return 0;
  }

  const unitPrice = Number(rawPrice);
  const quantity = Number(rawQuantity);

  if (
    !Number.isFinite(unitPrice) ||
    unitPrice < 0 ||
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    return 0;
  }

  return roundCurrency(calculateLineSubtotal(unitPrice, quantity));
}

/**
 * Sums all valid cart line subtotals without floating-point drift.
 */
export function calculateCartSubtotal(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }

  const totalPaise = items.reduce(
    (sumPaise, item) => sumPaise + toPaise(calculateItemSubtotal(item)),
    0
  );

  return roundCurrency(totalPaise / 100);
}

/**
 * Calculates applicable coupon or offer discount from a rule:
 * { type: 'percentage' | 'fixed', value, maxDiscount, minOrderAmount }.
 * Returns 0 when no valid rule applies, order minimum is unmet, or subtotal <= 0,
 * and clamps the discount cleanly so it never exceeds the cart subtotal.
 */
export function calculateDiscountAmount(subtotal, discountRule = null) {
  const safeSubtotal = Math.max(0, roundCurrency(subtotal));
  if (safeSubtotal <= 0 || !discountRule || typeof discountRule !== 'object') {
    return 0;
  }

  const discountType = String(discountRule.type || '')
    .trim()
    .toLowerCase();
  const rawValue = discountRule.value;
  if (
    rawValue === '' ||
    rawValue === null ||
    rawValue === undefined ||
    typeof rawValue === 'boolean'
  ) {
    return 0;
  }

  const discountValue = Number(rawValue);
  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    return 0;
  }

  const minOrderAmount = Number(discountRule.minOrderAmount);
  if (
    discountRule.minOrderAmount !== null &&
    discountRule.minOrderAmount !== undefined &&
    Number.isFinite(minOrderAmount) &&
    minOrderAmount > 0 &&
    safeSubtotal < minOrderAmount
  ) {
    return 0;
  }

  let computedDiscount = 0;

  if (discountType === 'percentage') {
    const safePercent = Math.min(discountValue, 100);
    computedDiscount = roundCurrency(safeSubtotal * (safePercent / 100));

    const maxDiscountCap = Number(discountRule.maxDiscount);
    if (
      discountRule.maxDiscount !== null &&
      discountRule.maxDiscount !== undefined &&
      discountRule.maxDiscount !== '' &&
      Number.isFinite(maxDiscountCap) &&
      maxDiscountCap >= 0
    ) {
      computedDiscount = Math.min(computedDiscount, roundCurrency(maxDiscountCap));
    }
  } else if (discountType === 'fixed') {
    computedDiscount = roundCurrency(discountValue);
  } else {
    return 0;
  }

  return roundCurrency(Math.min(Math.max(0, computedDiscount), safeSubtotal));
}

function normalizeDeliveryMethod(deliveryMethod) {
  return String(deliveryMethod || 'home_delivery')
    .trim()
    .toLowerCase() === 'store_pickup'
    ? 'store_pickup'
    : 'home_delivery';
}

function hasExplicitDeliveryFee(deliveryCharge) {
  if (
    deliveryCharge === '' ||
    deliveryCharge === null ||
    deliveryCharge === undefined ||
    typeof deliveryCharge === 'boolean'
  ) {
    return false;
  }
  const numericFee = Number(deliveryCharge);
  return Number.isFinite(numericFee) && numericFee >= 0;
}

function meetsFreeDeliveryThreshold(subtotal, freeDeliveryThreshold) {
  if (
    freeDeliveryThreshold === '' ||
    freeDeliveryThreshold === null ||
    freeDeliveryThreshold === undefined ||
    typeof freeDeliveryThreshold === 'boolean'
  ) {
    return false;
  }
  const threshold = Number(freeDeliveryThreshold);
  return Number.isFinite(threshold) && threshold > 0 && subtotal >= threshold;
}

/**
 * Calculates applicable delivery fee:
 * - Always 0 for 'store_pickup' or an empty cart (subtotal <= 0)
 * - Always 0 when freeDeliveryThreshold (> 0) is reached
 * - Otherwise returns configured deliveryCharge (defaulting to 0 when unconfigured)
 */
export function calculateDeliveryCharge(
  subtotal,
  {
    deliveryMethod = 'home_delivery',
    deliveryCharge = 0,
    freeDeliveryThreshold = null,
  } = {}
) {
  const safeSubtotal = Math.max(0, roundCurrency(subtotal));
  const normalizedMethod = normalizeDeliveryMethod(deliveryMethod);

  if (safeSubtotal <= 0 || normalizedMethod === 'store_pickup') {
    return 0;
  }

  if (meetsFreeDeliveryThreshold(safeSubtotal, freeDeliveryThreshold)) {
    return 0;
  }

  const parsedCharge = Number(deliveryCharge);
  if (!Number.isFinite(parsedCharge) || parsedCharge <= 0) {
    return 0;
  }

  return roundCurrency(parsedCharge);
}

/**
 * Computes complete client-side cart totals breakdown from cart items and options.
 * Explicitly marks estimates as client-side pending backend order validation.
 */
export function calculateCartTotals(items, options = {}) {
  const safeItems = Array.isArray(items) ? items : [];
  const itemCount = safeItems.reduce((sum, item) => {
    const qty = Number(item?.quantity);
    return Number.isFinite(qty) && qty > 0 ? sum + Math.floor(qty) : sum;
  }, 0);

  const subtotal = calculateCartSubtotal(safeItems);
  const discountAmount = calculateDiscountAmount(
    subtotal,
    options.discountRule || null
  );

  const deliveryMethod = normalizeDeliveryMethod(options.deliveryMethod);
  const isFreeDeliveryThresholdMet =
    deliveryMethod === 'home_delivery' &&
    subtotal > 0 &&
    meetsFreeDeliveryThreshold(subtotal, options.freeDeliveryThreshold);

  const hasConfiguredFee = hasExplicitDeliveryFee(options.deliveryCharge);
  const isDeliveryFeePending =
    subtotal > 0 &&
    deliveryMethod === 'home_delivery' &&
    !isFreeDeliveryThresholdMet &&
    !hasConfiguredFee;

  const deliveryCharge = calculateDeliveryCharge(subtotal, options);

  const finalTotalPaise = Math.max(
    0,
    toPaise(subtotal) - toPaise(discountAmount) + toPaise(deliveryCharge)
  );
  const finalTotal = roundCurrency(finalTotalPaise / 100);

  return {
    itemCount,
    subtotal,
    discountAmount,
    deliveryCharge,
    finalTotal,
    isDeliveryFeePending,
    deliveryMethod,
    isFreeDeliveryThresholdMet,
    isClientEstimate: true,
  };
}
