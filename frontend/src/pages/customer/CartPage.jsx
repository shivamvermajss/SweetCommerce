import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  ChevronRight,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  CartItemCard,
  CartSummaryBox,
  Container,
  EmptyState,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeading,
  ToastNotification,
} from '../../components/index.js';
import { buildCartItemKey } from '../../context/CartContext.jsx';
import { useCart } from '../../hooks/useCart.js';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { calculateCartTotals } from '../../utils/cartPricing.js';
import { validateCartAgainstCatalog } from '../../utils/cartValidation.js';

function resolveCartItemKey(item) {
  return (
    item?.key ||
    buildCartItemKey(
      item?.productId || item?.slug,
      item?.weightLabel || item?.variantId
    )
  );
}

/**
 * Customer Shopping Cart page (/cart).
 * Reads and updates global CartContext state by default while supporting controlled
 * props for isolated testing or custom overrides.
 */
export function CartPage({
  items,
  catalogProducts,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSyncCart,
  onAcceptUpdatedPrices,
}) {
  const navigate = useNavigate();
  const isControlled = items !== undefined;
  const {
    items: cartItems,
    pricing,
    validation,
    discountRule,
    updateItemQuantity,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
    syncCartWithCatalog,
    acceptUpdatedPrices,
  } = useCart();

  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const resolvedItems = isControlled
    ? Array.isArray(items)
      ? items
      : []
    : cartItems;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Shopping Cart | Ramesh Sweet Shop — Chunar, Mirzapur';

    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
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
    }, 3200);
  };

  const controlledPricing = useMemo(
    () => (isControlled ? calculateCartTotals(resolvedItems) : null),
    [isControlled, resolvedItems]
  );

  const controlledValidation = useMemo(
    () =>
      isControlled
        ? validateCartAgainstCatalog(resolvedItems, catalogProducts)
        : null,
    [isControlled, resolvedItems, catalogProducts]
  );

  const resolvedPricing = isControlled ? controlledPricing : pricing;
  const resolvedValidation = isControlled ? controlledValidation : validation;

  const totalPackCount = resolvedPricing.itemCount;

  const notifyMaxLimit = (targetItem, limit) => {
    const resolvedMax =
      Number(limit) ||
      Number(targetItem?.maxStock ?? targetItem?.variant?.stock ?? 20) ||
      20;
    const weightSuffix = targetItem?.weightLabel
      ? ` (${targetItem.weightLabel})`
      : '';
    showToast({
      type: 'warning',
      title: 'Maximum Pack Limit Reached',
      message: `Maximum available pack limit (${resolvedMax}) reached for ${
        targetItem?.name || 'this item'
      }${weightSuffix}.`,
    });
  };

  const handleQuantityChange = (targetItem, nextQuantity) => {
    const numericQty = Number(nextQuantity);
    if (!Number.isFinite(numericQty) || numericQty < 0) {
      return;
    }

    if (isControlled) {
      onUpdateQuantity?.(targetItem, Math.max(1, Math.floor(numericQty)));
      return;
    }

    const result = updateItemQuantity(
      resolveCartItemKey(targetItem),
      Math.floor(numericQty)
    );
    if (result?.clamped) {
      notifyMaxLimit(targetItem);
    }
  };

  const handleIncrement = (targetItem) => {
    if (isControlled) {
      const nextQty = (Number(targetItem.quantity) || 1) + 1;
      onUpdateQuantity?.(targetItem, nextQty);
      return;
    }

    const result = incrementItem(resolveCartItemKey(targetItem));
    if (result?.clamped) {
      notifyMaxLimit(targetItem);
    }
  };

  const handleDecrement = (targetItem) => {
    if (isControlled) {
      const nextQty = Math.max(1, (Number(targetItem.quantity) || 1) - 1);
      onUpdateQuantity?.(targetItem, nextQty);
      return;
    }

    decrementItem(resolveCartItemKey(targetItem));
  };

  const handleRemove = (targetItem) => {
    if (isControlled) {
      onRemoveItem?.(targetItem);
    } else {
      removeItem(resolveCartItemKey(targetItem));
    }

    const weightSuffix = targetItem.weightLabel
      ? ` (${targetItem.weightLabel})`
      : '';
    showToast({
      type: 'info',
      title: 'Item Removed',
      message: `Removed ${targetItem.name}${weightSuffix} from cart`,
    });
  };

  const handleConfirmClearCart = () => {
    if (isControlled) {
      onClearCart?.();
    } else {
      clearCart();
    }

    setIsClearModalOpen(false);
    showToast({
      type: 'info',
      title: 'Cart Cleared',
      message: 'Your cart has been cleared',
    });
  };

  const handleSyncCart = () => {
    if (isControlled) {
      onSyncCart?.();
    } else {
      syncCartWithCatalog();
    }

    showToast({
      type: 'success',
      title: 'Cart Updated',
      message:
        'Your cart has been updated with current availability, stock limits, and pricing.',
    });
  };

  const handleAcceptUpdatedPrices = () => {
    if (isControlled) {
      onAcceptUpdatedPrices?.();
    } else {
      acceptUpdatedPrices();
    }

    showToast({
      type: 'info',
      title: 'Prices Updated',
      message: 'Updated catalogue prices have been applied to your cart.',
    });
  };

  return (
    <div className="w-full bg-warm-cream pb-16">
      {/* Page Header & Breadcrumbs */}
      <section className="border-b border-walnut-brown/12 bg-pure-white py-8 sm:py-10">
        <Container>
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-walnut-brown/70"
          >
            <Link
              to={CUSTOMER_ROUTES.HOME}
              className="focus-heritage rounded transition-colors hover:text-sage-green"
            >
              Home
            </Link>
            <ChevronRight
              className="h-3.5 w-3.5 text-walnut-brown/45"
              aria-hidden="true"
            />
            <Link
              to={CUSTOMER_ROUTES.SHOP}
              className="focus-heritage rounded transition-colors hover:text-sage-green"
            >
              Our Sweets
            </Link>
            <ChevronRight
              className="h-3.5 w-3.5 text-walnut-brown/45"
              aria-hidden="true"
            />
            <span
              aria-current="page"
              className="font-semibold text-walnut-brown"
            >
              Cart
            </span>
          </nav>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Review Your Sweet Selection"
              title="Your Shopping Cart"
              align="left"
            />

            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="sage" size="md">
                {totalPackCount} {totalPackCount === 1 ? 'Pack' : 'Packs'} Selected
              </Badge>

              {resolvedItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsClearModalOpen(true)}
                  aria-label="Clear all items from shopping cart"
                  className="focus-heritage inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-walnut-brown/20 bg-pure-white px-3.5 py-1.5 text-xs font-semibold text-walnut-brown/85 transition-colors hover:border-orange-red/45 hover:bg-orange-red/10 hover:text-orange-red sm:min-h-10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear Cart</span>
                </button>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Main Cart Content or Empty Recovery State */}
      <section className="pt-8 sm:pt-10">
        <Container>
          {resolvedItems.length === 0 ? (
            <div className="py-6 sm:py-10">
              <EmptyState
                icon={ShoppingBag}
                title="Your cart is empty"
                description="Browse our traditional Indian sweets, freshly packed namkeen, and festive gift boxes to start building your order."
                actionLabel="Explore Our Sweets"
                onAction={() => navigate(CUSTOMER_ROUTES.SHOP)}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Left Column: Cart Items List */}
              <div className="space-y-4 lg:col-span-8">
                {/* Catalog Validation Alert Banner */}
                {(resolvedValidation.hasBlockingIssues ||
                  resolvedValidation.hasPriceChanges) && (
                  <div
                    role="alert"
                    className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:p-5 ${
                      resolvedValidation.hasBlockingIssues
                        ? 'border-orange-red/40 bg-pure-white text-walnut-brown'
                        : 'border-amber-glow bg-amber-glow/20 text-walnut-brown'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          resolvedValidation.hasBlockingIssues
                            ? 'bg-orange-red/12 text-orange-red'
                            : 'bg-amber-glow/35 text-walnut-brown'
                        }`}
                      >
                        <AlertCircle className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold text-walnut-brown">
                          {resolvedValidation.hasBlockingIssues
                            ? 'Action Needed Before Checkout'
                            : 'Menu Pricing Updated'}
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-walnut-brown/85 sm:text-sm">
                          {resolvedValidation.hasBlockingIssues
                            ? `${resolvedValidation.blockingCount} ${
                                resolvedValidation.blockingCount === 1
                                  ? 'item issue needs'
                                  : 'item issues need'
                              } attention (out of stock, unavailable weight, or stock limit exceeded).${
                                resolvedValidation.hasPriceChanges
                                  ? ' Item prices will also be updated.'
                                  : ''
                              }`
                            : 'One or more item prices changed since you added them to your cart.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {resolvedValidation.hasBlockingIssues ? (
                        <PrimaryButton
                          size="sm"
                          variant="moss"
                          onClick={handleSyncCart}
                          leftIcon={
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          }
                        >
                          Update Cart
                        </PrimaryButton>
                      ) : (
                        <PrimaryButton
                          size="sm"
                          variant="honey"
                          onClick={handleAcceptUpdatedPrices}
                          leftIcon={
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          }
                        >
                          Accept New Prices
                        </PrimaryButton>
                      )}
                    </div>
                  </div>
                )}

                {/* Item List Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                  <p className="text-sm font-medium text-walnut-brown/80">
                    Showing{' '}
                    <span className="font-semibold text-walnut-brown">
                      {resolvedItems.length}
                    </span>{' '}
                    {resolvedItems.length === 1 ? 'item' : 'items'} (
                    {totalPackCount}{' '}
                    {totalPackCount === 1 ? 'pack' : 'packs'})
                  </p>

                  <span className="text-xs text-walnut-brown/65">
                    Quantities adjust by selected pack weight
                  </span>
                </div>

                {/* Cart Line Item Cards */}
                <div className="space-y-4">
                  {resolvedItems.map((item) => {
                    const itemKey = resolveCartItemKey(item);
                    const itemIssues =
                      resolvedValidation.issuesByKey?.[itemKey] || [];
                    return (
                      <CartItemCard
                        key={itemKey}
                        item={item}
                        issues={itemIssues}
                        onUpdateQuantity={handleQuantityChange}
                        onIncrement={handleIncrement}
                        onDecrement={handleDecrement}
                        onRemove={handleRemove}
                        onMaxLimitReached={notifyMaxLimit}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Order Summary Box */}
              <div className="lg:col-span-4">
                <CartSummaryBox
                  pricing={resolvedPricing}
                  hasBlockingIssues={resolvedValidation.hasBlockingIssues}
                  discountCode={!isControlled ? discountRule?.code || '' : ''}
                />
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Clear Cart Confirmation Modal */}
      <Modal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        title="Clear Your Shopping Cart?"
        subtitle="This action will remove all selected sweets from your cart."
        size="sm"
        footer={
          <>
            <SecondaryButton
              variant="outline"
              size="sm"
              onClick={() => setIsClearModalOpen(false)}
            >
              Keep Items
            </SecondaryButton>
            <PrimaryButton
              variant="urgent"
              size="sm"
              onClick={handleConfirmClearCart}
              leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Yes, Clear Cart
            </PrimaryButton>
          </>
        }
      >
        <div className="flex items-start gap-3 text-sm leading-relaxed text-walnut-brown/85">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-red/10 text-orange-red">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <p>
            You currently have{' '}
            <strong className="font-semibold text-walnut-brown">
              {totalPackCount} {totalPackCount === 1 ? 'pack' : 'packs'}
            </strong>{' '}
            across{' '}
            <strong className="font-semibold text-walnut-brown">
              {resolvedItems.length}{' '}
              {resolvedItems.length === 1 ? 'item' : 'items'}
            </strong>
            . Are you sure you want to empty your shopping cart?
          </p>
        </div>
      </Modal>

      {/* Removal / Limit / Clear Feedback Toast */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm">
        <AnimatePresence>
          {toast && (
            <div className="pointer-events-auto">
              <ToastNotification
                key={toast.id}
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
    </div>
  );
}

export default CartPage;
