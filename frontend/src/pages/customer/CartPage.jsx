import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  CartItemCard,
  CartSummaryBox,
  Container,
  EmptyState,
  SectionHeading,
  ToastNotification,
} from '../../components/index.js';
import { buildCartItemKey } from '../../context/CartContext.jsx';
import { useCart } from '../../hooks/useCart.js';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { calculateLineSubtotal } from '../../utils/productPricing.js';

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
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) {
  const navigate = useNavigate();
  const isControlled = items !== undefined;
  const {
    items: cartItems,
    totalItemsCount,
    updateItemQuantity,
    removeItem,
    clearCart,
  } = useCart();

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

  const totalPackCount = useMemo(() => {
    if (!isControlled) {
      return totalItemsCount;
    }
    return resolvedItems.reduce(
      (sum, item) => sum + Math.max(1, Number(item.quantity) || 1),
      0
    );
  }, [isControlled, resolvedItems, totalItemsCount]);

  const cartSubtotal = useMemo(
    () =>
      resolvedItems.reduce(
        (sum, item) =>
          sum + calculateLineSubtotal(item.unitPrice, item.quantity),
        0
      ),
    [resolvedItems]
  );

  const handleQuantityChange = (targetItem, nextQuantity) => {
    const numericQty = Number(nextQuantity);
    const resolvedQty = Number.isFinite(numericQty) ? numericQty : 1;

    if (isControlled) {
      onUpdateQuantity?.(targetItem, Math.max(1, resolvedQty));
      return;
    }

    updateItemQuantity(resolveCartItemKey(targetItem), resolvedQty);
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
      message: `Removed ${targetItem.name}${weightSuffix} from your cart.`,
    });
  };

  const handleClear = () => {
    if (isControlled) {
      onClearCart?.();
    } else {
      clearCart();
    }

    showToast({
      type: 'info',
      title: 'Cart Cleared',
      message: 'All items have been removed from your shopping cart.',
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
              className="focus-heritage rounded transition-colors hover:text-amber-glow"
            >
              Home
            </Link>
            <ChevronRight
              className="h-3.5 w-3.5 text-walnut-brown/45"
              aria-hidden="true"
            />
            <Link
              to={CUSTOMER_ROUTES.SHOP}
              className="focus-heritage rounded transition-colors hover:text-amber-glow"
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

            <Badge variant="sage" size="md">
              {totalPackCount} {totalPackCount === 1 ? 'Pack' : 'Packs'} Selected
            </Badge>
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

                  <button
                    type="button"
                    onClick={handleClear}
                    className="focus-heritage inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-walnut-brown/75 transition-colors hover:bg-orange-red/10 hover:text-orange-red"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear Cart</span>
                  </button>
                </div>

                {/* Cart Line Item Cards */}
                <div className="space-y-4">
                  {resolvedItems.map((item) => (
                    <CartItemCard
                      key={resolveCartItemKey(item)}
                      item={item}
                      onUpdateQuantity={handleQuantityChange}
                      onRemove={handleRemove}
                    />
                  ))}
                </div>
              </div>

              {/* Right Column: Order Summary Box */}
              <div className="lg:col-span-4">
                <CartSummaryBox
                  itemCount={totalPackCount}
                  subtotal={cartSubtotal}
                />
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Removal / Preview Feedback Toast */}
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
