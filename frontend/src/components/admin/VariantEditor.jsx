import { Plus, Trash2 } from 'lucide-react';
import { SecondaryButton } from '../common/SecondaryButton.jsx';

/**
 * Creates a cleanly normalized weight-variant row compatible with productPricing helpers.
 *
 * @param {object} [preset={}]
 * @returns {object}
 */
export function createEmptyWeightVariant(preset = {}) {
  const uniqueSuffix = Math.random().toString(36).slice(2, 7);
  const label = String(preset.label ?? preset.weightLabel ?? '').trim();
  const stockRaw =
    preset.stockCount !== undefined
      ? preset.stockCount
      : preset.stock !== undefined
        ? preset.stock
        : 20;

  return {
    id: preset._id || preset.id || `variant-${Date.now()}-${uniqueSuffix}`,
    _id: preset._id || preset.id || `variant-${Date.now()}-${uniqueSuffix}`,
    label,
    weightLabel: label,
    weightInGrams:
      preset.weightInGrams !== undefined ? preset.weightInGrams : '',
    price: preset.price !== undefined ? preset.price : '',
    stockCount: stockRaw,
    stock: stockRaw,
    isAvailable: preset.isAvailable !== false,
  };
}

/**
 * Validates an array of weight-variant rows inside the Admin Product form.
 * Enforces at least one pack, non-empty label, positive numeric INR price,
 * non-negative integer stock count, and positive integer grams when provided.
 *
 * @param {Array} [variants=[]]
 * @returns {{ isValid: boolean, summaryError: string, rowErrors: Array<object> }}
 */
export function validateWeightVariants(variants = []) {
  if (!Array.isArray(variants) || variants.length === 0) {
    return {
      isValid: false,
      summaryError: 'Please add at least one weight pack variant.',
      rowErrors: [],
    };
  }

  let hasAnyRowError = false;
  const rowErrors = variants.map((variant) => {
    const errors = {};
    const label = String(variant?.label ?? variant?.weightLabel ?? '').trim();
    const rawPrice = variant?.price;
    const parsedPrice = Number(rawPrice);
    const rawStock =
      variant?.stockCount !== undefined ? variant.stockCount : variant?.stock;
    const parsedStock = Number(rawStock);
    const rawGrams = variant?.weightInGrams;

    if (!label) {
      errors.label = 'Pack label is required (e.g. 250g).';
    }

    if (
      rawPrice === '' ||
      rawPrice === null ||
      rawPrice === undefined ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0
    ) {
      errors.price = 'Price must be greater than ₹0.';
    }

    if (
      rawStock === '' ||
      rawStock === null ||
      rawStock === undefined ||
      !Number.isFinite(parsedStock) ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      errors.stockCount = 'Stock must be a non-negative integer.';
    }

    if (rawGrams !== '' && rawGrams !== null && rawGrams !== undefined) {
      const parsedGrams = Number(rawGrams);
      if (
        !Number.isFinite(parsedGrams) ||
        !Number.isInteger(parsedGrams) ||
        parsedGrams <= 0
      ) {
        errors.weightInGrams = 'Grams must be a positive whole number.';
      }
    }

    if (Object.keys(errors).length > 0) {
      hasAnyRowError = true;
    }

    return errors;
  });

  return {
    isValid: !hasAnyRowError,
    summaryError: hasAnyRowError
      ? 'Please fix highlighted weight pack fields before saving.'
      : '',
    rowErrors,
  };
}

/**
 * Reusable dynamic weight-variant editor for Admin Product Add/Edit modals.
 */
export function VariantEditor({
  variants = [],
  onChange,
  error = '',
  rowErrors = [],
  className = '',
}) {
  const safeVariants = Array.isArray(variants) ? variants : [];

  const handleRowChange = (index, fieldName, rawValue) => {
    if (typeof onChange !== 'function') {
      return;
    }

    const updated = safeVariants.map((row, idx) => {
      if (idx !== index) {
        return row;
      }

      if (fieldName === 'label') {
        return {
          ...row,
          label: rawValue,
          weightLabel: rawValue,
        };
      }

      if (fieldName === 'stockCount') {
        const numeric = rawValue === '' ? '' : Number(rawValue);
        const safeVal =
          rawValue === ''
            ? ''
            : Number.isFinite(numeric)
              ? numeric
              : rawValue;
        return {
          ...row,
          stockCount: safeVal,
          stock: safeVal,
        };
      }

      if (fieldName === 'price' || fieldName === 'weightInGrams') {
        const numeric = rawValue === '' ? '' : Number(rawValue);
        return {
          ...row,
          [fieldName]:
            rawValue === ''
              ? ''
              : Number.isFinite(numeric)
                ? numeric
                : rawValue,
        };
      }

      return {
        ...row,
        [fieldName]: rawValue,
      };
    });

    onChange(updated);
  };

  const handleAddVariant = () => {
    if (typeof onChange !== 'function') {
      return;
    }
    onChange([...safeVariants, createEmptyWeightVariant({ label: '' })]);
  };

  const handleRemoveVariant = (index) => {
    if (typeof onChange !== 'function' || safeVariants.length <= 1) {
      return;
    }
    onChange(safeVariants.filter((_, idx) => idx !== index));
  };

  return (
    <div className={`space-y-3 ${className}`.trim()}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-walnut-brown">
            Weight Pack Variations{' '}
            <span className="text-orange-red" aria-hidden="true">
              *
            </span>
          </p>
          <p className="text-[11px] text-walnut-brown/70">
            Configure independent pricing and stock per pack size (e.g., 250g,
            500g, 1kg).
          </p>
        </div>

        <SecondaryButton
          type="button"
          variant="sage"
          size="sm"
          onClick={handleAddVariant}
          leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Add Weight Pack
        </SecondaryButton>
      </div>

      <div className="space-y-3">
        {safeVariants.map((variant, index) => {
          const rowId = variant.id || variant._id || `row-${index}`;
          const currentErrors = rowErrors[index] || {};
          const packLabel = variant.label ?? variant.weightLabel ?? '';
          const packStock =
            variant.stockCount !== undefined
              ? variant.stockCount
              : (variant.stock ?? '');

          return (
            <div
              key={rowId}
              className="rounded-xl border border-walnut-brown/15 bg-warm-cream/65 p-3.5"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-start">
                {/* Pack Label */}
                <div className="sm:col-span-3">
                  <label
                    htmlFor={`variant-label-${index}`}
                    className="mb-1 block text-[11px] font-semibold text-walnut-brown/85"
                  >
                    Pack Label *
                  </label>
                  <input
                    id={`variant-label-${index}`}
                    type="text"
                    value={packLabel}
                    onChange={(event) =>
                      handleRowChange(index, 'label', event.target.value)
                    }
                    placeholder="250g / 500g / 1kg"
                    aria-invalid={Boolean(currentErrors.label)}
                    className={`focus-heritage h-10 w-full rounded-xl border bg-pure-white px-3 text-xs font-medium text-walnut-brown placeholder:text-walnut-brown/45 ${
                      currentErrors.label
                        ? 'border-orange-red'
                        : 'border-walnut-brown/20'
                    }`}
                  />
                  {currentErrors.label && (
                    <p
                      role="alert"
                      className="mt-1 text-[11px] font-medium text-orange-red"
                    >
                      {currentErrors.label}
                    </p>
                  )}
                </div>

                {/* Weight in Grams */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor={`variant-grams-${index}`}
                    className="mb-1 block text-[11px] font-semibold text-walnut-brown/85"
                  >
                    Grams (g)
                  </label>
                  <input
                    id={`variant-grams-${index}`}
                    type="number"
                    min="1"
                    step="1"
                    value={variant.weightInGrams ?? ''}
                    onChange={(event) =>
                      handleRowChange(index, 'weightInGrams', event.target.value)
                    }
                    placeholder="250"
                    aria-invalid={Boolean(currentErrors.weightInGrams)}
                    className={`focus-heritage h-10 w-full rounded-xl border bg-pure-white px-3 text-xs font-medium tabular-nums text-walnut-brown placeholder:text-walnut-brown/45 ${
                      currentErrors.weightInGrams
                        ? 'border-orange-red'
                        : 'border-walnut-brown/20'
                    }`}
                  />
                  {currentErrors.weightInGrams && (
                    <p
                      role="alert"
                      className="mt-1 text-[11px] font-medium text-orange-red"
                    >
                      {currentErrors.weightInGrams}
                    </p>
                  )}
                </div>

                {/* Price (INR) */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor={`variant-price-${index}`}
                    className="mb-1 block text-[11px] font-semibold text-walnut-brown/85"
                  >
                    Price (₹) *
                  </label>
                  <input
                    id={`variant-price-${index}`}
                    type="number"
                    min="1"
                    step="1"
                    value={variant.price ?? ''}
                    onChange={(event) =>
                      handleRowChange(index, 'price', event.target.value)
                    }
                    placeholder="320"
                    aria-invalid={Boolean(currentErrors.price)}
                    className={`focus-heritage h-10 w-full rounded-xl border bg-pure-white px-3 text-xs font-medium tabular-nums text-walnut-brown placeholder:text-walnut-brown/45 ${
                      currentErrors.price
                        ? 'border-orange-red'
                        : 'border-walnut-brown/20'
                    }`}
                  />
                  {currentErrors.price && (
                    <p
                      role="alert"
                      className="mt-1 text-[11px] font-medium text-orange-red"
                    >
                      {currentErrors.price}
                    </p>
                  )}
                </div>

                {/* Stock Count */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor={`variant-stock-${index}`}
                    className="mb-1 block text-[11px] font-semibold text-walnut-brown/85"
                  >
                    Stock *
                  </label>
                  <input
                    id={`variant-stock-${index}`}
                    type="number"
                    min="0"
                    step="1"
                    value={packStock}
                    onChange={(event) =>
                      handleRowChange(index, 'stockCount', event.target.value)
                    }
                    placeholder="20"
                    aria-invalid={Boolean(currentErrors.stockCount)}
                    className={`focus-heritage h-10 w-full rounded-xl border bg-pure-white px-3 text-xs font-medium tabular-nums text-walnut-brown placeholder:text-walnut-brown/45 ${
                      currentErrors.stockCount
                        ? 'border-orange-red'
                        : 'border-walnut-brown/20'
                    }`}
                  />
                  {currentErrors.stockCount && (
                    <p
                      role="alert"
                      className="mt-1 text-[11px] font-medium text-orange-red"
                    >
                      {currentErrors.stockCount}
                    </p>
                  )}
                </div>

                {/* Available Toggle + Remove Button */}
                <div className="flex items-center justify-between gap-2 pt-2 sm:col-span-3 sm:pt-6">
                  <label
                    htmlFor={`variant-available-${index}`}
                    className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-walnut-brown select-none"
                  >
                    <input
                      id={`variant-available-${index}`}
                      type="checkbox"
                      checked={variant.isAvailable !== false}
                      onChange={(event) =>
                        handleRowChange(
                          index,
                          'isAvailable',
                          event.target.checked,
                        )
                      }
                      className="focus-heritage h-4 w-4 cursor-pointer rounded border-walnut-brown/30 accent-sage-green"
                    />
                    <span>Available</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => handleRemoveVariant(index)}
                    disabled={safeVariants.length <= 1}
                    aria-label={`Remove weight pack ${packLabel || index + 1}`}
                    title={
                      safeVariants.length <= 1
                        ? 'At least one weight pack is required'
                        : 'Remove weight pack'
                    }
                    className="focus-heritage inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-orange-red transition-colors hover:bg-orange-red/10 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-orange-red">
          {error}
        </p>
      )}
    </div>
  );
}

export default VariantEditor;
