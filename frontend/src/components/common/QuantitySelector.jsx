import { Minus, Plus } from 'lucide-react';

const QUANTITY_SIZES = {
  sm: {
    wrapper: 'h-9 sm:h-10',
    button: 'w-9 sm:w-10',
    count: 'min-w-[2.25rem] text-xs sm:text-sm',
    icon: 'h-3.5 w-3.5',
  },
  md: {
    wrapper: 'h-11',
    button: 'w-11',
    count: 'min-w-[2.5rem] text-sm',
    icon: 'h-4 w-4',
  },
};

export function QuantitySelector({
  value = 1,
  min = 1,
  max = 99,
  onChange,
  onMaxReached,
  disabled = false,
  size = 'md',
  itemLabel = '',
  className = '',
}) {
  const sizeConfig = QUANTITY_SIZES[size] || QUANTITY_SIZES.md;
  const safeMin = Number.isFinite(Number(min)) ? Math.max(0, Math.floor(Number(min))) : 1;
  const safeMax = Number.isFinite(Number(max)) ? Math.max(safeMin, Math.floor(Number(max))) : 99;
  const rawValue = Number(value);
  const numericValue = Number.isFinite(rawValue)
    ? Math.max(safeMin, Math.floor(rawValue))
    : safeMin;
  const canDecrement = !disabled && numericValue > safeMin;
  const canIncrement = !disabled && numericValue < safeMax;

  const decreaseAriaLabel = itemLabel
    ? `Decrease quantity for ${itemLabel}`
    : 'Decrease quantity';
  const increaseAriaLabel = itemLabel
    ? `Increase quantity for ${itemLabel}`
    : 'Increase quantity';

  const handleDecrement = () => {
    if (canDecrement) {
      onChange?.(Math.max(safeMin, numericValue - 1));
    }
  };

  const handleIncrement = () => {
    if (!canIncrement) {
      if (!disabled && numericValue >= safeMax) {
        onMaxReached?.(safeMax);
      }
      return;
    }
    const nextValue = Math.min(safeMax, numericValue + 1);
    onChange?.(nextValue);
    if (nextValue >= safeMax) {
      onMaxReached?.(safeMax);
    }
  };

  return (
    <div
      className={`inline-flex items-center overflow-hidden rounded-xl border border-walnut-brown/25 bg-pure-white ${sizeConfig.wrapper} ${
        disabled ? 'opacity-60' : ''
      } ${className}`.trim()}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={!canDecrement}
        aria-label={decreaseAriaLabel}
        className={`focus-heritage flex h-full cursor-pointer items-center justify-center text-walnut-brown transition-colors hover:bg-sage-surface/35 disabled:cursor-not-allowed disabled:opacity-40 ${sizeConfig.button}`}
      >
        <Minus className={sizeConfig.icon} aria-hidden="true" />
      </button>

      <span
        aria-live="polite"
        className={`price-tabular flex h-full items-center justify-center border-x border-walnut-brown/15 px-2 select-none ${sizeConfig.count}`}
      >
        {numericValue}
      </span>

      <button
        type="button"
        onClick={handleIncrement}
        disabled={!canIncrement}
        aria-label={increaseAriaLabel}
        className={`focus-heritage flex h-full cursor-pointer items-center justify-center text-walnut-brown transition-colors hover:bg-sage-surface/35 disabled:cursor-not-allowed disabled:opacity-40 ${sizeConfig.button}`}
      >
        <Plus className={sizeConfig.icon} aria-hidden="true" />
      </button>
    </div>
  );
}

export default QuantitySelector;
