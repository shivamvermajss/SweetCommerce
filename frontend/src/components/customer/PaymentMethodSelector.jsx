import { Banknote, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import Badge from '../common/Badge.jsx';

export const CHECKOUT_PAYMENT_METHODS = {
  COD: 'cod',
  ONLINE: 'online',
};

export function getPaymentMethodDisplayLabel(
  paymentMethod = 'cod',
  deliveryMethod = 'home_delivery',
) {
  if (paymentMethod === CHECKOUT_PAYMENT_METHODS.ONLINE) {
    return 'Online Payment (UPI / Card / Netbanking)';
  }
  return deliveryMethod === 'store_pickup'
    ? 'Pay at Store Pickup (Cash)'
    : 'Cash on Delivery';
}

/**
 * Accessible Payment Method Selector offering Cash on Delivery (or Pay at Store Pickup)
 * and Online Payment (Phase 15 Razorpay sandbox integration notice).
 */
export function PaymentMethodSelector({
  value = 'cod',
  onChange,
  deliveryMethod = 'home_delivery',
  name = 'paymentMethod',
  disabled = false,
  error = '',
  className = '',
}) {
  const isPickup = deliveryMethod === 'store_pickup';
  const selectedMethod =
    value === CHECKOUT_PAYMENT_METHODS.ONLINE
      ? CHECKOUT_PAYMENT_METHODS.ONLINE
      : value === CHECKOUT_PAYMENT_METHODS.COD
        ? CHECKOUT_PAYMENT_METHODS.COD
        : '';

  const paymentOptions = [
    {
      value: CHECKOUT_PAYMENT_METHODS.COD,
      title: isPickup ? 'Pay at Store Pickup' : 'Cash on Delivery',
      description: 'Pay in cash when your order is delivered or collected.',
      metaText: isPickup
        ? 'Settle directly at the shop counter on pickup'
        : 'Pay cash at doorstep upon delivery',
      icon: Banknote,
      badgeText: isPickup ? 'Counter Cash' : null,
      badgeVariant: 'sage',
    },
    {
      value: CHECKOUT_PAYMENT_METHODS.ONLINE,
      title: 'Online Payment',
      description:
        'UPI, Debit/Credit Cards & Netbanking via secure Razorpay checkout.',
      metaText: 'Live payment gateway verification connects in Phase 15.',
      icon: CreditCard,
      badgeText: 'Phase 15 Sandbox Integration',
      badgeVariant: 'amber',
    },
  ];

  const handleSelect = (nextValue) => {
    if (disabled || typeof onChange !== 'function') {
      return;
    }
    onChange(nextValue);
  };

  return (
    <div className={`space-y-4 ${className}`.trim()}>
      <div
        role="radiogroup"
        aria-label="Payment method"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {paymentOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedMethod === option.value;
          const inputId = `payment-method-${option.value}`;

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
                      {option.badgeText && (
                        <div className="mt-1">
                          <Badge variant={option.badgeVariant} size="sm">
                            {option.badgeText}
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

              <p className="mt-3.5 border-t border-walnut-brown/10 pt-3 text-[11px] leading-relaxed font-medium text-walnut-brown/75">
                {option.metaText}
              </p>
            </label>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-orange-red">
          {error}
        </p>
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-walnut-brown/12 bg-warm-cream/55 px-3.5 py-2.5 text-xs leading-relaxed text-walnut-brown/80">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
          aria-hidden="true"
        />
        <span>
          No card or UPI credentials are stored on Ramesh Sweet Shop servers.
          Final COD &amp; online payment availability follow shop owner
          settings.
        </span>
      </div>
    </div>
  );
}

export default PaymentMethodSelector;
