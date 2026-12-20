import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Info } from 'lucide-react';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { useCart } from '../../hooks/useCart.js';
import { PLACEHOLDER_BEST_SELLERS } from '../../utils/placeholderCatalog.js';
import Container from '../common/Container.jsx';
import PrimaryButton from '../common/PrimaryButton.jsx';
import SectionHeading from '../common/SectionHeading.jsx';
import ToastNotification from '../common/ToastNotification.jsx';
import { ProductCard } from './ProductCard.jsx';

/**
 * Responsive "Best Selling Sweets" showcase section for the Ramesh Sweet Shop Homepage (Sub-phase 05.4).
 * Accepts optional live products and onAddToCart handler, falling back cleanly to PLACEHOLDER_BEST_SELLERS
 * with interactive ToastNotification feedback when adding weight variants to cart.
 */
export function BestSellersSection({
  products = PLACEHOLDER_BEST_SELLERS,
  onAddToCart,
  className = '',
}) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { addItem } = useCart();
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const resolvedProducts =
    Array.isArray(products) && products.length > 0
      ? products
      : PLACEHOLDER_BEST_SELLERS;

  const isShowingPlaceholders = resolvedProducts.some(
    (item) => item?.isPlaceholder
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleAddToCart = (product, activeVariant) => {
    if (!product || !activeVariant) {
      return;
    }

    const itemPayload = {
      product,
      variant: activeVariant,
      weightLabel: activeVariant.weightLabel,
      unitPrice: activeVariant.price,
      quantity: 1,
    };

    addItem(itemPayload);

    if (typeof onAddToCart === 'function') {
      onAddToCart(itemPayload);
    }

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    const toastId = Date.now();
    setToast({
      id: toastId,
      type: 'success',
      title: 'Added to Cart',
      message: `Added ${product.name} (${activeVariant.weightLabel}) to cart`,
    });

    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === toastId ? null : current));
    }, 3200);
  };

  const initialCardState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 16 };

  return (
    <section
      aria-label="Best Selling Sweets"
      className={`border-b border-walnut-brown/10 bg-pure-white py-14 sm:py-20 ${className}`.trim()}
    >
      <Container>
        <SectionHeading
          eyebrow="Customer Favourites • Freshly Prepared"
          title="Best Selling Sweets"
          subtitle="Our most loved traditional sweets, available in convenient pack weights for family enjoyment and gifting."
          align="center"
        />

        {/* Placeholder Transparency Disclosure */}
        {isShowingPlaceholders && (
          <div className="mx-auto mt-5 flex max-w-2xl items-center justify-center gap-2 rounded-xl border border-sage-green/35 bg-sage-surface/40 px-4 py-2.5 text-center text-xs font-medium text-walnut-brown/85">
            <Info
              className="h-4 w-4 shrink-0 text-sage-green"
              aria-hidden="true"
            />
            <span>
              Sample menu &amp; illustrative pricing shown during development —
              final catalogue and prices will be confirmed by the shop owner.
            </span>
          </div>
        )}

        {/* Responsive Product Grid (1 col mobile -> 2 cols sm -> 3 cols lg) */}
        <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-11 lg:grid-cols-3 lg:gap-8">
          {resolvedProducts.map((product, index) => (
            <motion.div
              key={product._id || product.slug || product.name || index}
              initial={initialCardState}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.45,
                delay: prefersReducedMotion ? 0 : Math.min(index * 0.06, 0.3),
                ease: 'easeOut',
              }}
              className="h-full"
            >
              <ProductCard
                product={product}
                onAddToCart={handleAddToCart}
              />
            </motion.div>
          ))}
        </div>

        {/* Centered Full Menu CTA */}
        <div className="mt-10 flex justify-center sm:mt-12">
          <PrimaryButton
            size="lg"
            variant="amber"
            onClick={() => navigate(CUSTOMER_ROUTES.SHOP)}
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Explore Full Menu
          </PrimaryButton>
        </div>
      </Container>

      {/* Immediate Add-to-Cart Feedback Toast */}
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
    </section>
  );
}

export default BestSellersSection;
