import { useEffect, useRef, useState } from 'react';
import { getVariantLabel } from '../utils/productPricing.js';
import { formatINR } from '../utils/uiHelpers.js';

/**
 * Shared Add-to-Cart feedback hook providing immediate ToastNotification confirmation
 * and forwarding structured item payloads when onAddToCart is provided.
 */
export function useCartFeedback(onAddToCart) {
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleAddToCart = (
    product,
    activeVariant,
    quantity = 1,
    options = {}
  ) => {
    if (!product || !activeVariant) {
      return;
    }

    const safeQty = Math.max(1, Number(quantity) || 1);
    const weightLabel = getVariantLabel(activeVariant);
    const unitPrice = Number(activeVariant.price) || 0;
    const subtotal = Math.round(unitPrice * safeQty * 100) / 100;

    const itemPayload = {
      productId: product._id || product.id || product.slug,
      variantId: activeVariant._id || activeVariant.sku || weightLabel,
      name: product.name,
      slug: product.slug,
      weightLabel,
      unitPrice,
      quantity: safeQty,
      subtotal,
      product,
      variant: activeVariant,
    };

    if (typeof onAddToCart === 'function') {
      onAddToCart(itemPayload);
    }

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    const toastId = Date.now();
    const message = options?.includeSubtotal
      ? `Added ${safeQty} × ${product.name} (${weightLabel}) — Subtotal ${formatINR(subtotal)}`
      : `Added ${product.name} (${weightLabel}) to cart`;

    setToast({
      id: toastId,
      type: 'success',
      title: 'Added to Cart',
      message,
    });

    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === toastId ? null : current));
    }, 3400);
  };

  const dismissToast = () => setToast(null);

  return { toast, dismissToast, handleAddToCart };
}

export default useCartFeedback;
