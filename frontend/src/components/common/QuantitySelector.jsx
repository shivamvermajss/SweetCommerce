import { Minus, Plus } from 'lucide-react';

const QUANTITY_SIZES = {
  sm: {
    wrapper: 'h-9',
    button: 'w-8',
    count: 'min-w-[2.25rem] text-xs',
    icon: 'h-3 w-3',
  },
  md: {
    wrapper: 'h-11',
    button: 'w-10',
    count: 'min-w-[2.5rem] text-sm',
    icon: 'h-3.5 w-3.5',
  },
};

export function QuantitySelector({
  value = 1,
  min = 1,
  max = 99,
  onChange,
  disabled = false,
  size = 'md',
  className = '',
}) {
  const sizeConfig = QUANTITY_SIZES[size] || QUANTITY_SIZES.md;
  const numericValue = Number(value) || min;
  const canDecrement = !disabled && numericValue > min;
  const canIncrement = !disabled && numericValue < max;

  const handleDecrement = () => {
    if (canDecrement) {
      onChange?.(Math.max(min, numericValue - 1));
    }
  };

  const handleIncrement = () => {
    if (canIncrement) {
      onChange?.(Math.min(max, numericValue + 1));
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
        aria-label="Decrease quantity"
        className={`focus-heritage flex h-full cursor-pointer items-center justify-center text-walnut-brown transition-colors hover:bg-warm-cream disabled:cursor-not-allowed disabled:opacity-40 ${sizeConfig.button}`}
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
        aria-label="Increase quantity"
        className={`focus-heritage flex h-full cursor-pointer items-center justify-center text-walnut-brown transition-colors hover:bg-warm-cream disabled:cursor-not-allowed disabled:opacity-40 ${sizeConfig.button}`}
      >
        <Plus className={sizeConfig.icon} aria-hidden="true" />
      </button>
    </div>
  );
}

export default QuantitySelector;
