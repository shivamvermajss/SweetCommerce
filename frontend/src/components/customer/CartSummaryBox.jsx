import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Store } from 'lucide-react';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { formatINR } from '../../utils/uiHelpers.js';
import Badge from '../common/Badge.jsx';
import { PrimaryButton } from '../common/PrimaryButton.jsx';

/**
 * Sticky Order Summary panel for CartPage and Checkout flow.
 * Intentionally avoids hardcoded delivery charges or unconfirmed discounts.
 */
export function CartSummaryBox({
  itemCount = 0,
  subtotal = 0,
  deliveryNote = 'Calculated at checkout • Free Store Pickup',
  onCheckout,
  checkoutTo = CUSTOMER_ROUTES.CHECKOUT,
  continueTo = CUSTOMER_ROUTES.SHOP,
  disabled = false,
  className = '',
}) {
  const navigate = useNavigate();
  const safeCount = Math.max(0, Number(itemCount) || 0);
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);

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
          icon={<Store className="h-3 w-3 text-sage-green" aria-hidden="true" />}
        >
          Free Store Pickup
        </Badge>
      </div>

      {/* Price Breakdown Lines */}
      <dl className="mt-5 space-y-3 border-t border-walnut-brown/12 pt-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-walnut-brown/80">
            Items ({safeCount} {safeCount === 1 ? 'pack' : 'packs'})
          </dt>
          <dd className="price-tabular font-semibold text-walnut-brown">
            {formatINR(safeSubtotal)}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="text-walnut-brown/80">Delivery Charge</dt>
          <dd className="text-right text-xs font-medium text-sage-green sm:max-w-[190px]">
            {deliveryNote}
          </dd>
        </div>
      </dl>

      {/* Estimated Total */}
      <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-walnut-brown/15 pt-4">
        <span className="font-display text-base font-bold text-walnut-brown">
          Estimated Total
        </span>
        <span className="price-tabular text-2xl font-bold text-walnut-brown">
          {formatINR(safeSubtotal)}
        </span>
      </div>

      {/* Checkout & Continue Shopping Actions */}
      <div className="mt-6 space-y-3">
        <PrimaryButton
          size="lg"
          variant="amber"
          fullWidth
          disabled={disabled || safeCount <= 0}
          onClick={handleCheckoutClick}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          Proceed to Checkout
        </PrimaryButton>

        <Link
          to={continueTo}
          className="focus-heritage inline-flex h-11 w-full items-center justify-center rounded-xl border border-walnut-brown/25 bg-pure-white px-4 text-sm font-semibold text-walnut-brown transition-colors hover:border-walnut-brown hover:bg-warm-cream"
        >
          Continue Shopping
        </Link>
      </div>

      {/* Server-Side Validation Disclosure */}
      <div className="mt-5 flex items-start gap-2 rounded-xl border border-walnut-brown/12 bg-warm-cream/60 px-3.5 py-2.5 text-xs leading-relaxed text-walnut-brown/80">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
          aria-hidden="true"
        />
        <span>
          Final prices and delivery charges are confirmed at checkout and
          validated on the server.
        </span>
      </div>
    </aside>
  );
}

export default CartSummaryBox;
