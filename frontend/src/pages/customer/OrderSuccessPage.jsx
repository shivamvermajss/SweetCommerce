import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  CreditCard,
  Info,
  MapPin,
  PackageSearch,
  Phone,
  ShoppingBag,
  Store,
  Truck,
  User,
} from 'lucide-react';
import {
  Badge,
  Container,
  EmptyState,
  PrimaryButton,
  ToastNotification,
} from '../../components/index.js';
import { getPaymentMethodDisplayLabel } from '../../components/customer/PaymentMethodSelector.jsx';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { LOCATION_SUMMARY } from '../../utils/brandConfig.js';
import { calculateItemSubtotal } from '../../utils/cartPricing.js';
import { formatINR } from '../../utils/uiHelpers.js';

export const LAST_PREVIEW_ORDER_STORAGE_KEY =
  'ramesh_sweet_shop_last_preview_order_v1';

/**
 * Generates a clearly marked preview order identifier so no fabricated
 * production order references are ever implied prior to backend Phase 13/16.
 */
export function buildPreviewOrderId(referenceDate = new Date()) {
  const dateObj =
    referenceDate instanceof Date && !Number.isNaN(referenceDate.getTime())
      ? referenceDate
      : new Date();
  const datePart = `${dateObj.getFullYear()}${String(
    dateObj.getMonth() + 1,
  ).padStart(2, '0')}${String(dateObj.getDate()).padStart(2, '0')}`;
  const randomSuffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RSS-PREVIEW-${datePart}-${randomSuffix}`;
}

export function savePreviewOrderToSessionStorage(orderSnapshot) {
  if (typeof window === 'undefined' || !orderSnapshot) {
    return false;
  }
  try {
    window.sessionStorage.setItem(
      LAST_PREVIEW_ORDER_STORAGE_KEY,
      JSON.stringify(orderSnapshot),
    );
    return true;
  } catch {
    return false;
  }
}

export function loadPreviewOrderFromSessionStorage() {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(LAST_PREVIEW_ORDER_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.orderId &&
      Array.isArray(parsed.items)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Post-checkout Order Confirmation Page (/order-success).
 * Reads order snapshot from route state or SSR-safe sessionStorage fallback,
 * showing Order ID copy, itemized pricing summary, fulfillment & payment details,
 * and Track Your Order / My Orders / Shop navigation actions.
 */
export function OrderSuccessPage({ initialOrder = null }) {
  const location = useLocation();
  const navigate = useNavigate();

  const resolvedOrder =
    initialOrder ||
    location.state?.order ||
    loadPreviewOrderFromSessionStorage();

  const [isCopied, setIsCopied] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Order Confirmed | Ramesh Sweet Shop — Chunar, Mirzapur';

    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const showToast = ({ type = 'info', title, message }) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    const toastId = Date.now();
    setToast({ id: toastId, type, title, message });
    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === toastId ? null : current));
    }, 3500);
  };

  const handleCopyOrderId = async () => {
    if (!resolvedOrder?.orderId) {
      return;
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(resolvedOrder.orderId);
      }
      setIsCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setIsCopied(false), 2500);

      showToast({
        type: 'success',
        title: 'Order ID Copied',
        message: `Copied ${resolvedOrder.orderId} to your clipboard.`,
      });
    } catch {
      showToast({
        type: 'info',
        title: 'Order Reference',
        message: `Use reference ID ${resolvedOrder.orderId} to track your order.`,
      });
    }
  };

  // Fallback EmptyState if accessed directly with no preview order snapshot
  if (!resolvedOrder) {
    return (
      <div className="bg-warm-cream py-12 sm:py-16">
        <Container>
          <EmptyState
            icon={PackageSearch}
            title="No Recent Order Found"
            description="We could not find a recent checkout confirmation in this session. Explore our freshly prepared sweets or track an existing order by ID."
            actionLabel="Explore Our Sweets"
            onAction={() => navigate(CUSTOMER_ROUTES.SHOP)}
            secondaryActionLabel="Track an Order"
            onSecondaryAction={() => navigate(CUSTOMER_ROUTES.TRACK_ORDER)}
          />
        </Container>
      </div>
    );
  }

  const safeItems = Array.isArray(resolvedOrder.items)
    ? resolvedOrder.items
    : [];
  const isStorePickup = resolvedOrder.deliveryMethod === 'store_pickup';
  const pricing = resolvedOrder.pricing || {};
  const itemCount = Math.max(
    0,
    Number(pricing.itemCount) ||
      safeItems.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0),
  );
  const subtotal = Math.max(0, Number(pricing.subtotal) || 0);
  const discountAmount = Math.max(0, Number(pricing.discountAmount) || 0);
  const deliveryCharge = Math.max(0, Number(pricing.deliveryCharge) || 0);
  const isFreeThresholdMet = Boolean(pricing.isFreeDeliveryThresholdMet);
  const isDeliveryFeePending = Boolean(pricing.isDeliveryFeePending);
  const finalTotal = Math.max(0, Number(pricing.finalTotal) || subtotal);

  let deliveryChargeNode;
  if (isStorePickup) {
    deliveryChargeNode = (
      <span className="font-semibold text-sage-green">Free (Store Pickup)</span>
    );
  } else if (
    isFreeThresholdMet ||
    (!isDeliveryFeePending && deliveryCharge === 0 && subtotal > 0)
  ) {
    deliveryChargeNode = (
      <span className="font-semibold text-sage-green">Free</span>
    );
  } else if (isDeliveryFeePending || subtotal <= 0) {
    deliveryChargeNode = (
      <span className="text-xs font-medium text-walnut-brown/75">
        Calculated per area
      </span>
    );
  } else {
    deliveryChargeNode = (
      <span className="price-tabular font-semibold text-walnut-brown">
        {formatINR(deliveryCharge)}
      </span>
    );
  }

  const scheduleText = [
    resolvedOrder.schedule?.dateDisplay || resolvedOrder.schedule?.date,
    resolvedOrder.schedule?.timeSlot,
  ]
    .filter(Boolean)
    .join(' \u2022 ');

  const trackingUrl = `${CUSTOMER_ROUTES.TRACK_ORDER}?orderId=${encodeURIComponent(
    resolvedOrder.orderId,
  )}`;

  return (
    <div className="bg-warm-cream py-8 sm:py-12">
      <Container>
        {/* Success Header Card */}
        <section className="surface-card overflow-hidden border border-sage-green/45">
          <div className="bg-sage-surface/35 px-6 py-8 text-center sm:px-8">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-green text-pure-white shadow-xs">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>

            <div className="mb-3 flex justify-center">
              <Badge variant="amber" size="sm">
                UI Preview Mode
              </Badge>
            </div>

            <h1 className="heading-section text-walnut-brown">
              Order Confirmed!
            </h1>
            <p className="body-lead mx-auto mt-2 max-w-xl text-walnut-brown/85">
              Thank You for Your Order &mdash; your selection from Ramesh Sweet
              Shop has been captured in UI preview mode.
            </p>

            {/* Order ID Pill + Copy Action */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-xl border border-walnut-brown/20 bg-pure-white px-4 py-2.5 shadow-2xs">
                <span className="text-xs font-medium text-walnut-brown/70">
                  Order ID:
                </span>
                <span className="font-mono text-sm font-bold tracking-wide text-walnut-brown">
                  {resolvedOrder.orderId}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyOrderId}
                aria-label="Copy Order ID"
                className="focus-heritage inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-walnut-brown/20 bg-pure-white px-3.5 text-xs font-semibold text-walnut-brown transition-colors hover:border-sage-green hover:bg-warm-cream/60"
              >
                {isCopied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-sage-green"
                      aria-hidden="true"
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className="h-3.5 w-3.5 text-sage-green"
                      aria-hidden="true"
                    />
                    <span>Copy Order ID</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-start justify-center gap-2 border-t border-walnut-brown/12 bg-pure-white px-6 py-3 text-xs leading-relaxed text-walnut-brown/80 sm:px-8">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
              aria-hidden="true"
            />
            <span>
              Live database order creation, Razorpay verification, and WhatsApp
              notifications connect in Phases 14&ndash;16.
            </span>
          </div>
        </section>

        {/* Order Details Grid */}
        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Ordered Items & Financial Totals */}
          <section
            aria-labelledby="order-success-summary-heading"
            className="surface-card p-6 sm:p-8 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-walnut-brown/12 pb-4">
              <h2
                id="order-success-summary-heading"
                className="font-display text-xl font-bold text-walnut-brown"
              >
                Order Summary
              </h2>
              <Badge variant="sage" size="sm">
                {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
              </Badge>
            </div>

            <ul
              aria-label="Confirmed order items"
              className="mt-4 divide-y divide-walnut-brown/10"
            >
              {safeItems.map((item) => {
                const lineSubtotal =
                  item.lineSubtotal !== undefined
                    ? Number(item.lineSubtotal)
                    : calculateItemSubtotal(item);
                const weightText = item.weightLabel || item.variantLabel;
                return (
                  <li
                    key={item.key || `${item.productId}-${weightText}`}
                    className="flex items-start justify-between gap-4 py-3.5 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-walnut-brown">
                        {item.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-walnut-brown/75">
                        {weightText && (
                          <span className="rounded-md bg-sage-surface/45 px-2 py-0.5 text-[11px] font-semibold text-walnut-brown">
                            {weightText}
                          </span>
                        )}
                        <span className="tabular-nums font-medium">
                          Qty: {item.quantity}
                        </span>
                      </div>
                    </div>
                    <span className="price-tabular shrink-0 font-semibold text-walnut-brown">
                      {formatINR(lineSubtotal)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-walnut-brown/12 pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-walnut-brown/80">Items Subtotal</dt>
                <dd className="price-tabular font-semibold text-walnut-brown">
                  {formatINR(subtotal)}
                </dd>
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-medium text-sage-green">
                    Discount
                    {pricing.discountCode ? ` (${pricing.discountCode})` : ''}
                  </dt>
                  <dd className="price-tabular font-semibold text-sage-green">
                    &minus; {formatINR(discountAmount)}
                  </dd>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <dt className="text-walnut-brown/80">Delivery Charge</dt>
                <dd>{deliveryChargeNode}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-walnut-brown/15 pt-4">
              <span className="font-display text-base font-bold text-walnut-brown">
                Final Total
              </span>
              <span className="price-tabular text-2xl font-bold text-walnut-brown">
                {formatINR(finalTotal)}
              </span>
            </div>
          </section>

          {/* Right Column: Delivery Method, Schedule & Payment Info */}
          <aside
            aria-label="Delivery and Payment Information"
            className="surface-card space-y-5 p-6 sm:p-8 lg:col-span-5"
          >
            <div className="border-b border-walnut-brown/12 pb-4">
              <h2 className="font-display text-xl font-bold text-walnut-brown">
                Delivery &amp; Payment Info
              </h2>
            </div>

            {/* Customer Contact */}
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center gap-2 font-semibold text-walnut-brown">
                <User className="h-4 w-4 text-sage-green" aria-hidden="true" />
                <span>Customer Details</span>
              </div>
              <p className="text-walnut-brown/85">
                {resolvedOrder.customer?.fullName || 'Customer'}
              </p>
              {resolvedOrder.customer?.phone && (
                <p className="inline-flex items-center gap-1.5 text-xs text-walnut-brown/75">
                  <Phone
                    className="h-3.5 w-3.5 text-sage-green"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    +91 {resolvedOrder.customer.phone}
                  </span>
                </p>
              )}
              {resolvedOrder.customer?.email && (
                <p className="text-xs text-walnut-brown/75">
                  {resolvedOrder.customer.email}
                </p>
              )}
            </div>

            {/* Delivery Method & Location */}
            <div className="space-y-1.5 border-t border-walnut-brown/10 pt-4 text-sm">
              <div className="flex items-center gap-2 font-semibold text-walnut-brown">
                {isStorePickup ? (
                  <Store
                    className="h-4 w-4 text-sage-green"
                    aria-hidden="true"
                  />
                ) : (
                  <Truck
                    className="h-4 w-4 text-sage-green"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {isStorePickup ? 'Store Pickup (Free)' : 'Home Delivery'}
                </span>
              </div>

              {isStorePickup ? (
                <p className="flex items-start gap-1.5 text-xs leading-relaxed text-walnut-brown/80">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>
                    {resolvedOrder.pickupLocation || LOCATION_SUMMARY}
                  </span>
                </p>
              ) : (
                <div className="space-y-0.5 text-xs leading-relaxed text-walnut-brown/80">
                  <p>{resolvedOrder.customer?.addressLine}</p>
                  <p>
                    {resolvedOrder.customer?.area} &ndash;{' '}
                    <span className="font-semibold tabular-nums">
                      {resolvedOrder.customer?.pincode}
                    </span>
                  </p>
                  {resolvedOrder.customer?.landmark && (
                    <p className="text-walnut-brown/70">
                      Landmark: {resolvedOrder.customer.landmark}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Scheduled Slot */}
            {scheduleText && (
              <div className="space-y-1 border-t border-walnut-brown/10 pt-4 text-sm">
                <div className="flex items-center gap-2 font-semibold text-walnut-brown">
                  <Calendar
                    className="h-4 w-4 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>
                    {isStorePickup ? 'Pickup Schedule' : 'Delivery Schedule'}
                  </span>
                </div>
                <p className="text-xs text-walnut-brown/80">{scheduleText}</p>
              </div>
            )}

            {/* Payment Method & Status */}
            <div className="space-y-2 border-t border-walnut-brown/10 pt-4 text-sm">
              <div className="flex items-center gap-2 font-semibold text-walnut-brown">
                <CreditCard
                  className="h-4 w-4 text-sage-green"
                  aria-hidden="true"
                />
                <span>Payment Information</span>
              </div>
              <p className="text-xs font-medium text-walnut-brown/85">
                {getPaymentMethodDisplayLabel(
                  resolvedOrder.paymentMethod,
                  resolvedOrder.deliveryMethod,
                )}
              </p>
              <div>
                <Badge variant="amber" size="sm">
                  {resolvedOrder.paymentStatusLabel ||
                    'Preview — Pending Live Integration'}
                </Badge>
              </div>
            </div>
          </aside>
        </div>

        {/* Recovery & Next Actions */}
        <section
          aria-label="Order next actions"
          className="surface-card mt-7 flex flex-wrap items-center justify-between gap-4 p-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <PrimaryButton
              variant="moss"
              size="md"
              onClick={() => navigate(trackingUrl)}
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Track Your Order
            </PrimaryButton>

            <Link
              to={CUSTOMER_ROUTES.MY_ORDERS}
              className="focus-heritage inline-flex h-11 items-center gap-2 rounded-xl border border-walnut-brown/25 bg-pure-white px-4 text-sm font-semibold text-walnut-brown transition-colors hover:border-sage-green hover:bg-sage-surface/25"
            >
              <ClipboardList
                className="h-4 w-4 text-sage-green"
                aria-hidden="true"
              />
              <span>View My Orders</span>
            </Link>
          </div>

          <Link
            to={CUSTOMER_ROUTES.SHOP}
            className="focus-heritage inline-flex h-11 items-center gap-2 rounded-xl border border-walnut-brown/20 bg-warm-cream/65 px-4 text-sm font-semibold text-walnut-brown transition-colors hover:border-sage-green"
          >
            <ShoppingBag
              className="h-4 w-4 text-sage-green"
              aria-hidden="true"
            />
            <span>Continue Shopping</span>
          </Link>
        </section>
      </Container>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <div className="fixed right-5 bottom-5 z-50 w-full max-w-sm pl-5">
            <ToastNotification
              id={toast.id}
              type={toast.type}
              title={toast.title}
              message={toast.message}
              onClose={() => setToast(null)}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default OrderSuccessPage;
