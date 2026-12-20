import { useMemo } from 'react';
import {
  getVariantLabel,
  isVariantAvailable,
} from '../../utils/productPricing.js';
import { formatINR } from '../../utils/uiHelpers.js';

function resolveSelectedIndex(variants, selectedVariant) {
  if (!Array.isArray(variants) || variants.length === 0) {
    return -1;
  }

  if (typeof selectedVariant === 'number') {
    return selectedVariant >= 0 && selectedVariant < variants.length
      ? selectedVariant
      : 0;
  }

  if (selectedVariant && typeof selectedVariant === 'object') {
    const selectedLabel = getVariantLabel(selectedVariant).toLowerCase();
    const matchedIdx = variants.findIndex((variant) => {
      if (variant === selectedVariant) {
        return true;
      }
      if (variant?._id && selectedVariant?._id && variant._id === selectedVariant._id) {
        return true;
      }
      if (variant?.sku && selectedVariant?.sku && variant.sku === selectedVariant.sku) {
        return true;
      }
      return (
        Boolean(selectedLabel) &&
        getVariantLabel(variant).toLowerCase() === selectedLabel
      );
    });
    return matchedIdx >= 0 ? matchedIdx : 0;
  }

  return 0;
}

/**
 * Reusable weight-variant selector supporting compact ProductCard pills ("sm")
 * and detailed ProductDetailPage tier cards ("md") with per-variant stock & MRP handling.
 */
export function WeightVariantSelector({
  variants = [],
  selectedVariant = 0,
  onSelectVariant,
  masterAvailable = true,
  size = 'md',
  disableUnavailable = size === 'md',
  ariaLabel = 'Weight pack options',
  className = '',
}) {
  const safeVariants = Array.isArray(variants) ? variants : [];

  const activeIndex = useMemo(
    () => resolveSelectedIndex(safeVariants, selectedVariant),
    [safeVariants, selectedVariant]
  );

  if (safeVariants.length === 0) {
    return null;
  }

  if (size === 'sm') {
    return (
      <div
        className={`flex flex-wrap gap-1.5 ${className}`.trim()}
        role="group"
        aria-label={ariaLabel}
      >
        {safeVariants.map((variant, index) => {
          const isSelected = index === activeIndex;
          const variantAvailable = isVariantAvailable(variant, masterAvailable);
          const isDisabled = Boolean(disableUnavailable && !variantAvailable);
          const label = getVariantLabel(variant);

          return (
            <button
              key={variant._id || variant.sku || label || index}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectVariant?.(variant, index)}
              aria-pressed={isSelected}
              className={`focus-heritage rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                isSelected
                  ? 'cursor-pointer border-amber-glow bg-amber-glow text-walnut-brown'
                  : !variantAvailable
                    ? `border-walnut-brown/15 bg-warm-cream/60 text-walnut-brown/45 line-through ${
                        isDisabled
                          ? 'cursor-not-allowed opacity-65'
                          : 'cursor-pointer hover:border-walnut-brown/30'
                      }`
                    : 'cursor-pointer border-walnut-brown/20 bg-warm-cream/65 text-walnut-brown hover:border-amber-glow hover:bg-amber-glow/15'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    );
  }

  const gridColumnsClass =
    safeVariants.length === 1
      ? 'grid-cols-1 sm:max-w-xs'
      : safeVariants.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-3';

  return (
    <div
      className={`grid gap-2.5 ${gridColumnsClass} ${className}`.trim()}
      role="group"
      aria-label={ariaLabel}
    >
      {safeVariants.map((variant, index) => {
        const isSelected = index === activeIndex;
        const variantAvailable = isVariantAvailable(variant, masterAvailable);
        const isDisabled = Boolean(disableUnavailable && !variantAvailable);
        const label = getVariantLabel(variant);
        const currentPrice = Number(variant?.price);
        const originalPrice = Number(variant?.originalPrice);
        const showMrp =
          Number.isFinite(originalPrice) &&
          Number.isFinite(currentPrice) &&
          originalPrice > currentPrice;

        return (
          <button
            key={variant._id || variant.sku || label || index}
            type="button"
            disabled={isDisabled}
            onClick={() => onSelectVariant?.(variant, index)}
            aria-pressed={isSelected}
            className={`focus-heritage flex flex-col items-start justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
              isSelected
                ? 'cursor-pointer border-amber-glow bg-amber-glow/25 text-walnut-brown ring-2 ring-amber-glow/75'
                : !variantAvailable
                  ? 'cursor-not-allowed border-walnut-brown/15 bg-warm-cream/55 text-walnut-brown/50 opacity-75'
                  : 'cursor-pointer border-walnut-brown/20 bg-pure-white text-walnut-brown hover:border-amber-glow hover:bg-warm-cream/40'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span
                className={`text-sm font-bold ${
                  !variantAvailable ? 'line-through' : 'text-walnut-brown'
                }`}
              >
                {label}
              </span>

              {!variantAvailable && (
                <span className="rounded-full bg-orange-red/12 px-2 py-0.5 text-[10px] font-semibold text-orange-red">
                  Out of Stock
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
              <span className="price-tabular text-xs font-semibold text-walnut-brown/90">
                {formatINR(variant?.price)}
              </span>
              {showMrp && (
                <span className="price-tabular text-[11px] font-normal text-walnut-brown/45 line-through">
                  {formatINR(variant.originalPrice)}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default WeightVariantSelector;
