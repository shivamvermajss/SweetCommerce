import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, ShieldCheck, Store } from 'lucide-react';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { formatINR } from '../../utils/uiHelpers.js';
import Badge from '../common/Badge.jsx';
import { PrimaryButton } from '../common/PrimaryButton.jsx';

/**
 * Sticky Order Summary panel for CartPage and Checkout flow.
 * Displays live subtotal, discount, delivery status, and client-side estimated total
 * while clearly reminding customers that final totals are validated server-side.
 */
export function CartSummaryBox({
  pricing = null,
  itemCount = 0,
  subtotal = 0,
  discountCode = '',
  deliveryNote = 'Calculated at checkout',
  hasBlockingIssues = false,
  onCheckout,
  checkoutTo = CUSTOMER_ROUTES.CHECKOUT,
  continueTo = CUSTOMER_ROUTES.SHOP,
  disabled = false,
  className = '',
}) {
  const navigate = useNavigate();

  const safeCount = Math.max(
    0,
    Number(pricing ? pricing.itemCount : itemCount) || 0
  );
  const safeSubtotal = Math.max(
    0,
    Number(pricing ? pricing.subtotal : subtotal) || 0
  );
  const discountAmount = Math.max(0, Number(pricing?.discountAmount) || 0);
  const deliveryCharge = Math.max(0, Number(pricing?.deliveryCharge) || 0);
  const deliveryMethod = pricing?.deliveryMethod || 'home_delivery';
  const isFreeThresholdMet = Boolean(pricing?.isFreeDeliveryThresholdMet);
  const isDeliveryFeePending = pricing
    ? Boolean(pricing.isDeliveryFeePending)
    : safeSubtotal > 0 && deliveryMethod === 'home_delivery';
  const finalTotal = Math.max(
    0,
    Number(pricing ? pricing.finalTotal : safeSubtotal) || 0
  );

  let deliveryDisplayNode;
  if (deliveryMethod === 'store_pickup') {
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
        {deliveryNote}
      </span>
    );
  } else {
    deliveryDisplayNode = (
      <span className="price-tabular font-semibold text-walnut-brown">
        {formatINR(deliveryCharge)}
      </span>
    );
  }

  const handleCheckoutClick = () => {
    if (typeof onCheckout === 'function') {
      onCheckout();
      return;
    }
    navigate(checkoutTo);
  };

  return (
    <aside
      aria-label="Order Summary"
      className={`surface-card p-6 lg:sticky lg:top-24 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold text-walnut-brown">
          Order Summary
        </h2>
        <Badge
          variant="sage"
          size="sm"
          icon={<Store className="h-3 w-3 text-walnut-brown" aria-hidden="true" />}
        >
          Free Store Pickup
        </Badge>
      </div>

      {/* Price Breakdown Lines */}
      <dl className="mt-5 space-y-3 border-t border-walnut-brown/14 pt-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-walnut-brown/80">
            Items Subtotal ({safeCount} {safeCount === 1 ? 'pack' : 'packs'})
          </dt>
          <dd className="price-tabular font-semibold text-walnut-brown">
            {formatINR(safeSubtotal)}
          </dd>
        </div>

        {discountAmount > 0 && (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sage-green font-medium">
              Discount{discountCode ? ` (${discountCode})` : ''}
            </dt>
            <dd className="price-tabular font-semibold text-sage-green">
              &ndash; {formatINR(discountAmount)}
            </dd>
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <dt className="text-walnut-brown/80">Delivery Charge</dt>
          <dd className="text-right sm:max-w-[190px]">{deliveryDisplayNode}</dd>
        </div>
      </dl>

      {/* Final Estimated Total */}
      <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-walnut-brown/15 pt-4">
        <span className="font-display text-base font-bold text-walnut-brown">
          Final Estimated Total
        </span>
        <span className="price-tabular text-2xl font-bold text-walnut-brown">
          {formatINR(finalTotal)}
        </span>
      </div>

      {/* Checkout & Continue Shopping Actions */}
      <div className="mt-6 space-y-3">
        <PrimaryButton
          size="lg"
          variant="amber"
          fullWidth
          disabled={disabled || safeCount <= 0 || hasBlockingIssues}
          onClick={handleCheckoutClick}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Proceed to Checkout
        </PrimaryButton>

        {hasBlockingIssues && safeCount > 0 && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-orange-red/35 bg-orange-red/8 px-3 py-2 text-xs font-semibold text-orange-red"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Resolve unavailable items above to proceed to checkout</span>
          </p>
        )}

        <Link
          to={continueTo}
          className="focus-heritage inline-flex h-11 w-full items-center justify-center rounded-xl border border-walnut-brown/25 bg-pure-white px-4 text-sm font-semibold text-walnut-brown transition-colors hover:border-walnut-brown/45 hover:bg-sage-surface/35"
        >
          Continue Shopping
        </Link>
      </div>

      {/* Server-Side Validation Disclosure */}
      <div className="mt-5 flex items-start gap-2 rounded-xl border border-walnut-brown/14 bg-warm-cream/70 px-3.5 py-2.5 text-xs leading-relaxed text-walnut-brown/80">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
          aria-hidden="true"
        />
        <span>
          Client-side estimate only &mdash; final prices, discounts, and delivery
          charges are re-validated on the backend before order creation.
        </span>
      </div>
    </aside>
  );
}

export default CartSummaryBox;
