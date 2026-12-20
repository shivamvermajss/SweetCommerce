import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CreditCard,
  ShieldCheck,
  Store,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { calculateItemSubtotal } from '../../utils/cartPricing.js';
import { formatINR } from '../../utils/uiHelpers.js';
import Badge from '../common/Badge.jsx';
import { PrimaryButton } from '../common/PrimaryButton.jsx';
import { SecondaryButton } from '../common/SecondaryButton.jsx';
import { getPaymentMethodDisplayLabel } from './PaymentMethodSelector.jsx';

/**
 * Dedicated sticky Checkout Order Summary panel (Sub-phase 09.5).
 * Displays itemized weights/quantities/subtotals, fulfillment recap, optional promo code preview,
 * full financial breakdown (`tabular-nums`), and primary Place Order CTA.
 */
export function CheckoutOrderSummary({
  items = [],
  pricing = null,
  deliveryMethod = 'home_delivery',
  schedule = {},
  paymentMethod = 'cod',
  discountRule = null,
  onApplyPromo,
  onClearPromo,
  promoMessage = '',
  hasBlockingIssues = false,
  isSubmitting = false,
  onPlaceOrder,
  className = '',
}) {
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [localPromoNote, setLocalPromoNote] = useState('');

  const safeItems = Array.isArray(items) ? items : [];
  const safeCount = Math.max(
    0,
    Number(pricing?.itemCount) ||
      safeItems.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0),
  );
  const safeSubtotal = Math.max(0, Number(pricing?.subtotal) || 0);
  const discountAmount = Math.max(0, Number(pricing?.discountAmount) || 0);
  const deliveryCharge = Math.max(0, Number(pricing?.deliveryCharge) || 0);
  const isStorePickup =
    (pricing?.deliveryMethod || deliveryMethod) === 'store_pickup';
  const isFreeThresholdMet = Boolean(pricing?.isFreeDeliveryThresholdMet);
  const isDeliveryFeePending = pricing
    ? Boolean(pricing.isDeliveryFeePending)
    : safeSubtotal > 0 && !isStorePickup;
  const finalTotal = Math.max(
    0,
    Number(pricing ? pricing.finalTotal : safeSubtotal) || 0,
  );

  let deliveryDisplayNode;
  if (isStorePickup) {
    deliveryDisplayNode = (
      <span className="font-semibold text-sage-green">Free (Store Pickup)</span>
    );
  } else if (
    isFreeThresholdMet ||
    (!isDeliveryFeePending && deliveryCharge === 0 && safeSubtotal > 0)
  ) {
    deliveryDisplayNode = (
      <span className="font-semibold text-sage-green">Free</span>
    );
  } else if (isDeliveryFeePending || safeSubtotal <= 0) {
    deliveryDisplayNode = (
      <span className="text-xs font-medium text-walnut-brown/75">
        Calculated at checkout
      </span>
    );
  } else {
    deliveryDisplayNode = (
      <span className="price-tabular font-semibold text-walnut-brown">
        {formatINR(deliveryCharge)}
      </span>
    );
  }

  const scheduleSummary = [
    schedule?.dateDisplay || schedule?.date,
    schedule?.timeSlot,
  ]
    .filter(Boolean)
    .join(' \u2022 ');

  const handlePromoSubmit = (event) => {
    event.preventDefault();
    const cleanedCode = promoCodeInput.trim().toUpperCase();
    if (!cleanedCode) {
      setLocalPromoNote('Enter a coupon code to preview.');
      return;
    }

    setLocalPromoNote('');
    if (typeof onApplyPromo === 'function') {
      onApplyPromo(cleanedCode);
      return;
    }

    setLocalPromoNote(
      'Promo code verification connects with backend offers in Phases 13 & 16.',
    );
  };

  const activePromoNotice = promoMessage || localPromoNote;

  return (
    <aside
      aria-label="Order Summary"
      className={`surface-card rounded-2xl border border-walnut-brown/15 bg-pure-white p-6 lg:sticky lg:top-24 ${className}`.trim()}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-walnut-brown/12 pb-4">
        <h2 className="font-display text-xl font-bold text-walnut-brown">
          Order Summary
        </h2>
        <Badge variant="sage" size="sm">
          {safeCount} {safeCount === 1 ? 'Item' : 'Items'}
        </Badge>
      </div>

      {/* Itemized Sweet List */}
      <ul
        aria-label="Order line items"
        className="mt-4 max-h-72 divide-y divide-walnut-brown/10 overflow-y-auto pr-1"
      >
        {safeItems.map((item) => {
          const lineTotal = calculateItemSubtotal(item);
          const weightText = item.weightLabel || item.variantLabel;
          return (
            <li
              key={item.key || `${item.productId}-${weightText}`}
              className="flex items-start justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-walnut-brown">
                  {item.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-walnut-brown/75">
                  {weightText && (
                    <span className="rounded-md bg-sage-surface/45 px-1.5 py-0.5 text-[11px] font-semibold text-walnut-brown">
                      {weightText}
                    </span>
                  )}
                  <span className="tabular-nums font-medium">
                    &times; {item.quantity}
                  </span>
                </div>
              </div>
              <span className="price-tabular shrink-0 font-semibold text-walnut-brown">
                {formatINR(lineTotal)}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Fulfillment Recap Box (#F4F1E8 tint) */}
      <div className="mt-4 space-y-2.5 rounded-xl border border-walnut-brown/12 bg-warm-cream p-3.5 text-xs text-walnut-brown">
        <div className="flex items-start gap-2">
          {isStorePickup ? (
            <Store
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-green"
              aria-hidden="true"
            />
          ) : (
            <Truck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-green"
              aria-hidden="true"
            />
          )}
          <div>
            <span className="font-semibold text-walnut-brown">
              Delivery Method:{' '}
            </span>
            <span className="text-walnut-brown/85">
              {isStorePickup ? 'Store Pickup' : 'Home Delivery'}
            </span>
          </div>
        </div>

        {scheduleSummary && (
          <div className="flex items-start gap-2">
            <Calendar
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-green"
              aria-hidden="true"
            />
            <div>
              <span className="font-semibold text-walnut-brown">
                Scheduled Slot:{' '}
              </span>
              <span className="text-walnut-brown/85">{scheduleSummary}</span>
            </div>
          </div>
        )}

        <div className="flex items-start gap-2">
          <CreditCard
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-green"
            aria-hidden="true"
          />
          <div>
            <span className="font-semibold text-walnut-brown">
              Payment Method:{' '}
            </span>
            <span className="text-walnut-brown/85">
              {getPaymentMethodDisplayLabel(
                paymentMethod,
                isStorePickup ? 'store_pickup' : 'home_delivery',
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Optional Promo / Coupon Preview Input */}
      <div className="mt-4 border-t border-walnut-brown/12 pt-4">
        {discountRule?.code ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-sage-green/45 bg-sage-surface/35 px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-walnut-brown">
              <Tag className="h-3.5 w-3.5 text-sage-green" aria-hidden="true" />
              <span>Coupon Applied: {discountRule.code}</span>
            </span>
            {typeof onClearPromo === 'function' && (
              <button
                type="button"
                onClick={onClearPromo}
                aria-label={`Remove coupon ${discountRule.code}`}
                className="focus-heritage inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-semibold text-orange-red hover:bg-orange-red/10"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                <span>Remove</span>
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handlePromoSubmit} noValidate className="space-y-1.5">
            <label
              htmlFor="checkout-promo-code"
              className="block text-xs font-semibold text-walnut-brown/80"
            >
              Promo Code (Optional)
            </label>
            <div className="flex gap-2">
              <input
                id="checkout-promo-code"
                type="text"
                value={promoCodeInput}
                onChange={(event) => {
                  setPromoCodeInput(event.target.value);
                  if (localPromoNote) setLocalPromoNote('');
                }}
                placeholder="Enter offer code"
                className="focus-heritage h-10 min-w-0 flex-1 rounded-xl border border-walnut-brown/20 bg-pure-white px-3 text-xs font-medium uppercase text-walnut-brown placeholder:normal-case placeholder:text-walnut-brown/45"
              />
              <SecondaryButton type="submit" variant="outline" size="sm">
                Apply
              </SecondaryButton>
            </div>
            {activePromoNotice && (
              <p className="text-[11px] leading-relaxed text-walnut-brown/75">
                {activePromoNotice}
              </p>
            )}
          </form>
        )}
      </div>

      {/* Financial Breakdown */}
      <dl className="mt-4 space-y-2.5 border-t border-walnut-brown/12 pt-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-walnut-brown/80">Items Subtotal</dt>
          <dd className="price-tabular font-semibold text-walnut-brown">
            {formatINR(safeSubtotal)}
          </dd>
        </div>

        {discountAmount > 0 && (
          <div className="flex items-center justify-between gap-3">
            <dt className="font-medium text-sage-green">
              Discount{discountRule?.code ? ` (${discountRule.code})` : ''}
            </dt>
            <dd className="price-tabular font-semibold text-sage-green">
              &minus; {formatINR(discountAmount)}
            </dd>
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <dt className="text-walnut-brown/80">Delivery Charge</dt>
          <dd className="text-right">{deliveryDisplayNode}</dd>
        </div>
      </dl>

      {/* Final Total */}
      <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-walnut-brown/15 pt-4">
        <span className="font-display text-base font-bold text-walnut-brown">
          Final Total
        </span>
        <span className="price-tabular text-2xl font-bold text-walnut-brown">
          {formatINR(finalTotal)}
        </span>
      </div>

      {/* Place Order Primary CTA */}
      <div className="mt-5 space-y-3">
        <PrimaryButton
          type="button"
          variant="moss"
          size="lg"
          fullWidth
          disabled={hasBlockingIssues || isSubmitting || safeItems.length === 0}
          isLoading={isSubmitting}
          onClick={onPlaceOrder}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Place Order
        </PrimaryButton>

        {hasBlockingIssues && safeItems.length > 0 && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-orange-red/35 bg-orange-red/8 px-3 py-2 text-xs font-semibold text-orange-red"
          >
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            <span>
              Resolve unavailable items in your cart before placing your order.
            </span>
          </p>
        )}
      </div>

      {/* Estimate & Backend Validation Disclaimer */}
      <div className="mt-5 flex items-start gap-2 rounded-xl border border-sage-green/35 bg-sage-surface/35 p-3 text-xs leading-relaxed text-walnut-brown/85">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
          aria-hidden="true"
        />
        <span>
          Prices, discounts &amp; delivery fees will be verified on the server
          upon live checkout integration (Phases 14&ndash;16).
        </span>
      </div>
    </aside>
  );
}

export default CheckoutOrderSummary;
