import { CheckCircle2, MapPin, Store, Truck } from 'lucide-react';
import { LOCATION_SUMMARY } from '../../utils/brandConfig.js';
import Badge from '../common/Badge.jsx';

const FULFILLMENT_OPTIONS = [
  {
    value: 'home_delivery',
    title: 'Home Delivery',
    description:
      'Delivered fresh to your doorstep across owner-approved Chunar areas.',
    metaText: 'Delivery charges calculated per area & order settings',
    icon: Truck,
    badgeLabel: null,
  },
  {
    value: 'store_pickup',
    title: 'Store Pickup',
    description:
      'Collect your freshly packed order directly from our shop.',
    metaText: `${LOCATION_SUMMARY} (exact pickup timings await owner confirmation)`,
    icon: Store,
    badgeLabel: 'Free',
  },
];

/**
 * Accessible fulfillment selector allowing shoppers to choose between
 * Home Delivery and Store Pickup during checkout.
 */
export function DeliveryMethodSelector({
  value = 'home_delivery',
  onChange,
  name = 'deliveryMethod',
  disabled = false,
  className = '',
}) {
  const selectedMethod =
    value === 'store_pickup' ? 'store_pickup' : 'home_delivery';

  const handleSelect = (nextMethod) => {
    if (disabled || typeof onChange !== 'function') {
      return;
    }
    onChange(nextMethod);
  };

  return (
    <div
      role="radiogroup"
      aria-label="Fulfillment delivery method"
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${className}`.trim()}
    >
      {FULFILLMENT_OPTIONS.map((option) => {
        const Icon = option.icon;
        const isSelected = selectedMethod === option.value;
        const inputId = `delivery-method-${option.value}`;

        return (
          <label
            key={option.value}
            htmlFor={inputId}
            className={`relative flex cursor-pointer flex-col justify-between rounded-2xl border p-5 transition-all duration-150 focus-within:ring-2 focus-within:ring-sage-green focus-within:ring-offset-2 focus-within:ring-offset-warm-cream ${
              disabled ? 'cursor-not-allowed opacity-60' : ''
            } ${
              isSelected
                ? 'border-sage-green bg-sage-surface/25 ring-2 ring-sage-green/45 shadow-sm'
                : 'border-walnut-brown/15 bg-pure-white hover:border-sage-green/60 hover:bg-warm-cream/40'
            }`}
          >
            <input
              id={inputId}
              type="radio"
              name={name}
              value={option.value}
              checked={isSelected}
              disabled={disabled}
              onChange={() => handleSelect(option.value)}
              className="sr-only"
            />

            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isSelected
                        ? 'bg-walnut-brown text-amber-glow'
                        : 'bg-sage-surface/45 text-walnut-brown'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <div>
                    <span className="block font-sans text-sm font-bold text-walnut-brown">
                      {option.title}
                    </span>
                    {option.badgeLabel && (
                      <div className="mt-1">
                        <Badge variant="sage" size="sm">
                          {option.badgeLabel}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-sage-green bg-sage-green text-pure-white'
                      : 'border-walnut-brown/30 bg-pure-white'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-walnut-brown/85">
                {option.description}
              </p>
            </div>

            <p className="mt-3.5 flex items-start gap-1.5 border-t border-walnut-brown/10 pt-3 text-[11px] leading-relaxed font-medium text-walnut-brown/75">
              {option.value === 'store_pickup' && (
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-green"
                  aria-hidden="true"
                />
              )}
              <span>{option.metaText}</span>
            </p>
          </label>
        );
      })}
    </div>
  );
}

export default DeliveryMethodSelector;
