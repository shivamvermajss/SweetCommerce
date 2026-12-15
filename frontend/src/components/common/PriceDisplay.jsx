import { formatINR } from '../../utils/uiHelpers.js';

const PRICE_SIZES = {
  sm: {
    current: 'text-sm font-semibold',
    original: 'text-xs',
    weight: 'text-[11px]',
  },
  md: {
    current: 'text-lg font-bold',
    original: 'text-xs',
    weight: 'text-xs',
  },
  lg: {
    current: 'text-2xl font-bold',
    original: 'text-sm',
    weight: 'text-sm',
  },
};

export function PriceDisplay({
  price,
  originalPrice,
  weightLabel,
  size = 'md',
  className = '',
}) {
  const sizeConfig = PRICE_SIZES[size] || PRICE_SIZES.md;
  const currentNum = Number(price);
  const originalNum = Number(originalPrice);
  const showOriginal =
    Number.isFinite(originalNum) &&
    Number.isFinite(currentNum) &&
    originalNum > currentNum;

  return (
    <div className={`inline-flex flex-wrap items-baseline gap-2 ${className}`.trim()}>
      <span className={`price-tabular text-walnut-brown ${sizeConfig.current}`}>
        {formatINR(price)}
      </span>

      {showOriginal && (
        <span
          className={`price-tabular font-normal text-walnut-brown/50 line-through ${sizeConfig.original}`}
        >
          {formatINR(originalPrice)}
        </span>
      )}

      {weightLabel && (
        <span className={`font-sans font-medium text-walnut-brown/70 ${sizeConfig.weight}`}>
          / {weightLabel}
        </span>
      )}
    </div>
  );
}

export default PriceDisplay;
