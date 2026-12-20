import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  ChevronRight,
  Info,
  SearchX,
  ShoppingBag,
  Store,
} from 'lucide-react';
import {
  Badge,
  Container,
  EmptyState,
  ErrorState,
  HeritageDivider,
  LoadingSpinner,
  PriceDisplay,
  PrimaryButton,
  ProductCard,
  ProductSpecifications,
  QuantitySelector,
  SecondaryButton,
  SectionHeading,
  ToastNotification,
  WeightVariantSelector,
} from '../../components/index.js';
import { useCart } from '../../hooks/useCart.js';
import { useCartFeedback } from '../../hooks/useCartFeedback.js';
import {
  CUSTOMER_ROUTES,
  getCategoryPath,
} from '../../routes/routePaths.js';
import {
  matchesProductCategory,
  PLACEHOLDER_CATEGORIES,
  PLACEHOLDER_PRODUCTS,
} from '../../utils/placeholderCatalog.js';
import {
  calculateLineSubtotal,
  findMatchingVariantIndex,
  formatWeightTierSummary,
  getDefaultWeightVariantIndex,
  getVariantLabel,
  getVariantStock,
  isVariantAvailable,
} from '../../utils/productPricing.js';
import { getStockStatusMeta } from '../../utils/themeTokens.js';
import { formatINR } from '../../utils/uiHelpers.js';

function normalizeImages(images, productName) {
  if (!Array.isArray(images)) {
    return [];
  }
  return images
    .map((img, idx) => {
      if (typeof img === 'string' && img.trim().length > 0) {
        return {
          url: img,
          alt: `${productName || 'Sweet'} view ${idx + 1}`,
        };
      }
      if (img && typeof img.url === 'string' && img.url.trim().length > 0) {
        return {
          url: img.url,
          alt: img.alt || `${productName || 'Sweet'} view ${idx + 1}`,
        };
      }
      return null;
    })
    .filter(Boolean);
}

/**
 * Customer Product Details Page (/product/:slug).
 * Displays image gallery, dynamic weight-variant pricing & stock status,
 * QuantitySelector, Add-to-Cart confirmation, breadcrumbs, and related sweets.
 */
export function ProductDetailPage({
  products,
  categories,
  onAddToCart,
  isLoading = false,
  error = null,
  onRetry,
}) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const weightQuery = searchParams.get('weight') || '';
  const prevWeightQueryRef = useRef(weightQuery);
  const navigate = useNavigate();
  const { addItem } = useCart();
  const handleCartAdd = useCallback(
    (itemPayload) => {
      addItem(itemPayload);
      if (typeof onAddToCart === 'function') {
        onAddToCart(itemPayload);
      }
    },
    [addItem, onAddToCart]
  );
  const { toast, dismissToast, handleAddToCart } =
    useCartFeedback(handleCartAdd);

  const decodedSlug = slug
    ? decodeURIComponent(String(slug)).trim().toLowerCase()
    : '';

  const resolvedProducts =
    products !== undefined
      ? Array.isArray(products)
        ? products
        : []
      : PLACEHOLDER_PRODUCTS;
  const resolvedCategories =
    categories !== undefined
      ? Array.isArray(categories)
        ? categories
        : []
      : PLACEHOLDER_CATEGORIES;

  const product = useMemo(
    () =>
      resolvedProducts.find(
        (item) => String(item?.slug || '').trim().toLowerCase() === decodedSlug
      ) || null,
    [resolvedProducts, decodedSlug]
  );

  const variants = useMemo(
    () => (Array.isArray(product?.weightVariants) ? product.weightVariants : []),
    [product]
  );
  const masterAvailable = product?.isAvailable !== false;

  const [selectedVariantIndex, setSelectedVariantIndex] = useState(() => {
    if (weightQuery) {
      const matchedIdx = findMatchingVariantIndex(variants, weightQuery);
      if (matchedIdx >= 0) {
        return matchedIdx;
      }
    }
    return getDefaultWeightVariantIndex(product);
  });
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [failedImageUrls, setFailedImageUrls] = useState({});
  const prevSlugRef = useRef(decodedSlug);

  // Reset gallery, active weight variant (?weight= aware), and quantity only when product changes
  useEffect(() => {
    if (prevSlugRef.current !== decodedSlug) {
      prevSlugRef.current = decodedSlug;
      prevWeightQueryRef.current = weightQuery;
      const matchedIdx = weightQuery
        ? findMatchingVariantIndex(variants, weightQuery)
        : -1;
      setSelectedVariantIndex(
        matchedIdx >= 0 ? matchedIdx : getDefaultWeightVariantIndex(product)
      );
      setQuantity(1);
      setActiveImageIndex(0);
      setFailedImageUrls({});
    }
  }, [decodedSlug, product, variants, weightQuery]);

  // Synchronize ?weight= query parameter changes dynamically
  useEffect(() => {
    if (weightQuery !== prevWeightQueryRef.current) {
      prevWeightQueryRef.current = weightQuery;
      const matchedIdx = findMatchingVariantIndex(variants, weightQuery);
      if (matchedIdx >= 0) {
        setSelectedVariantIndex(matchedIdx);
      }
    }
  }, [weightQuery, variants]);

  // Dynamic page title
  useEffect(() => {
    const previousTitle = document.title;
    document.title = product
      ? `${product.name} | Ramesh Sweet Shop — Chunar, Mirzapur`
      : 'Sweet Not Found | Ramesh Sweet Shop — Chunar, Mirzapur';

    return () => {
      document.title = previousTitle;
    };
  }, [product]);

  const categorySlug =
    product?.categorySlug ||
    (typeof product?.category === 'string'
      ? product.category
      : product?.category?.slug) ||
    '';

  const matchedCategory = useMemo(
    () =>
      resolvedCategories.find(
        (c) =>
          String(c?.slug || '').trim().toLowerCase() ===
          String(categorySlug).trim().toLowerCase()
      ) || null,
    [resolvedCategories, categorySlug]
  );

  const categoryLabel =
    product?.categoryName || matchedCategory?.name || 'Our Sweets';

  const relatedProducts = useMemo(() => {
    if (!product) {
      return [];
    }
    const candidates = resolvedProducts.filter(
      (item) => item.slug !== product.slug
    );
    const sameCategory = categorySlug
      ? candidates.filter((item) => matchesProductCategory(item, categorySlug))
      : [];

    if (sameCategory.length >= 3) {
      return sameCategory.slice(0, 3);
    }

    const usedIds = new Set(sameCategory.map((item) => item._id || item.slug));
    const fallbackItems = candidates.filter(
      (item) => !usedIds.has(item._id || item.slug)
    );
    return [...sameCategory, ...fallbackItems].slice(0, 3);
  }, [product, resolvedProducts, categorySlug]);

  if (error) {
    return (
      <div className="w-full bg-warm-cream py-16 sm:py-24">
        <Container>
          <ErrorState
            title="Unable to Load Sweet Details"
            message={
              typeof error === 'string'
                ? error
                : error?.message ||
                  'We encountered an issue loading this sweet. Please try again.'
            }
            onRetry={onRetry || (() => window.location.reload())}
          />
        </Container>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full bg-warm-cream py-12 sm:py-16">
        <Container>
          <div className="mb-6 flex justify-center">
            <LoadingSpinner
              size="md"
              showLabel
              label="Loading sweet details..."
            />
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="surface-card p-5 lg:col-span-6">
              <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-warm-cream" />
            </div>
            <div className="surface-card space-y-4 p-6 sm:p-8 lg:col-span-6">
              <div className="h-6 w-32 animate-pulse rounded-full bg-warm-cream" />
              <div className="h-9 w-3/4 animate-pulse rounded-xl bg-warm-cream" />
              <div className="h-4 w-full animate-pulse rounded bg-warm-cream/80" />
              <div className="h-12 w-40 animate-pulse rounded-xl bg-warm-cream" />
              <div className="grid grid-cols-3 gap-2.5">
                <div className="h-16 animate-pulse rounded-xl bg-warm-cream" />
                <div className="h-16 animate-pulse rounded-xl bg-warm-cream" />
                <div className="h-16 animate-pulse rounded-xl bg-warm-cream" />
              </div>
              <div className="h-12 w-full animate-pulse rounded-xl bg-sage-surface/55" />
            </div>
          </div>
        </Container>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="w-full bg-warm-cream py-16 sm:py-24">
        <Container>
          <EmptyState
            icon={SearchX}
            title="Sweet Not Found"
            description={`We could not find a sweet matching "${slug || ''}". Explore our full menu or return to the homepage.`}
            actionLabel="Explore All Sweets"
            onAction={() => navigate(CUSTOMER_ROUTES.SHOP)}
            secondaryActionLabel="Return Home"
            onSecondaryAction={() => navigate(CUSTOMER_ROUTES.HOME)}
          />
        </Container>
      </div>
    );
  }

  const normalizedImages = normalizeImages(product.images, product.name);
  const safeImageIndex =
    normalizedImages.length > 0
      ? Math.min(activeImageIndex, normalizedImages.length - 1)
      : 0;
  const activeImage = normalizedImages[safeImageIndex] || null;
  const hasRenderableActiveImage =
    Boolean(activeImage?.url) && !failedImageUrls[activeImage.url];

  const safeVariantIndex =
    variants.length > 0 ? Math.min(selectedVariantIndex, variants.length - 1) : 0;
  const activeVariant = variants[safeVariantIndex] || null;

  const variantStock = getVariantStock(activeVariant);
  const variantAvailable = isVariantAvailable(activeVariant, masterAvailable);
  const stockMeta = getStockStatusMeta(variantStock, variantAvailable);
  const isOutOfStock = !variantAvailable;
  const availabilityLabel = isOutOfStock
    ? 'Currently Out of Stock'
    : stockMeta.label;

  const isPureVeg = product.dietary?.isPureVeg !== false;
  const activeUnitPrice = Number(activeVariant?.price ?? 0);
  const computedSubtotal = calculateLineSubtotal(activeUnitPrice, quantity);
  const weightTierSummary = formatWeightTierSummary(variants);
  const otherAvailableVariants = masterAvailable
    ? variants
        .map((variant, index) => ({ variant, index }))
        .filter(
          ({ variant, index }) =>
            index !== safeVariantIndex &&
            isVariantAvailable(variant, masterAvailable)
        )
    : [];

  const handleSelectVariant = (variant, index) => {
    setSelectedVariantIndex(index);
    const label = getVariantLabel(variant);
    prevWeightQueryRef.current = label;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (label) {
          next.set('weight', label);
        } else {
          next.delete('weight');
        }
        return next;
      },
      { replace: true }
    );
  };

  const handlePrimaryAddToCart = () => {
    if (!activeVariant || isOutOfStock) {
      return;
    }
    handleAddToCart(product, activeVariant, quantity, {
      includeSubtotal: true,
    });
  };

  return (
    <div className="w-full bg-warm-cream pb-16">
      {/* Breadcrumb Bar */}
      <div className="border-b border-walnut-brown/12 bg-pure-white">
        <Container className="py-3.5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-walnut-brown/70"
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
            {categorySlug && (
              <>
                <ChevronRight
                  className="h-3.5 w-3.5 text-walnut-brown/45"
                  aria-hidden="true"
                />
                <Link
                  to={getCategoryPath(categorySlug)}
                  className="focus-heritage rounded transition-colors hover:text-sage-green"
                >
                  {categoryLabel}
                </Link>
              </>
            )}
            <ChevronRight
              className="h-3.5 w-3.5 text-walnut-brown/45"
              aria-hidden="true"
            />
            <span
              aria-current="page"
              className="font-semibold text-walnut-brown"
            >
              {product.name}
            </span>
          </nav>
        </Container>
      </div>

      {/* Main 2-Column Product Hero */}
      <section className="pt-8 sm:pt-10">
        <Container>
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Product Gallery */}
            <div className="lg:col-span-6">
              <div className="surface-card overflow-hidden p-3.5 sm:p-5">
                <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-walnut-brown/12 bg-warm-cream">
                  {hasRenderableActiveImage ? (
                    <img
                      src={activeImage.url}
                      alt={activeImage.alt}
                      className="h-full w-full object-cover"
                      onError={() =>
                        setFailedImageUrls((prev) => ({
                          ...prev,
                          [activeImage.url]: true,
                        }))
                      }
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-pure-white text-sage-green shadow-xs">
                        <Store className="h-8 w-8" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display text-base font-semibold text-walnut-brown">
                          {product.name}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-walnut-brown/70">
                          <Camera
                            className="h-3.5 w-3.5 text-sage-green"
                            aria-hidden="true"
                          />
                          <span>
                            Authentic product photography pending owner upload
                          </span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Thumbnail Switcher when > 1 image is supplied */}
                {normalizedImages.length > 1 && (
                  <div
                    className="mt-3 flex flex-wrap gap-2.5"
                    role="group"
                    aria-label="Product image thumbnails"
                  >
                    {normalizedImages.map((img, idx) => {
                      const isSelected = idx === safeImageIndex;
                      return (
                        <button
                          key={`${img.url}-${idx}`}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          aria-pressed={isSelected}
                          aria-label={`View image ${idx + 1} of ${product.name}`}
                          className={`focus-heritage h-16 w-20 cursor-pointer overflow-hidden rounded-xl border bg-warm-cream transition-all ${
                            isSelected
                              ? 'border-sage-green ring-2 ring-sage-green/45'
                              : 'border-walnut-brown/15 opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={img.url}
                            alt={img.alt}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Purchase & Product Details Panel */}
            <div className="lg:col-span-6">
              <div className="surface-card p-6 sm:p-8">
                {/* Top Status & Category Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  {isPureVeg && (
                    <Badge
                      variant="sage"
                      size="sm"
                      icon={<span className="h-2 w-2 rounded-full bg-sage-green" />}
                    >
                      100% Pure Veg
                    </Badge>
                  )}

                  {categorySlug && (
                    <Link
                      to={getCategoryPath(categorySlug)}
                      className="focus-heritage rounded-full"
                    >
                      <Badge
                        variant="cream"
                        size="sm"
                        className="transition-colors hover:border-sage-green"
                      >
                        {categoryLabel}
                      </Badge>
                    </Link>
                  )}

                  {product.isPlaceholder && (
                    <Badge variant="amber" size="sm">
                      Illustrative Catalogue &amp; Sample Pricing
                    </Badge>
                  )}
                </div>

                {/* Title & Description */}
                <h1 className="heading-section mt-4 text-walnut-brown">
                  {product.name}
                </h1>
                <HeritageDivider align="left" className="mt-3" />

                <p className="body-lead mt-4 text-walnut-brown/85">
                  {product.description || product.shortDescription}
                </p>

                {/* Active Price & Stock Row */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-walnut-brown/12 py-4">
                  <div>
                    {activeVariant ? (
                      <PriceDisplay
                        price={activeVariant.price}
                        originalPrice={activeVariant.originalPrice}
                        weightLabel={getVariantLabel(activeVariant)}
                        size="lg"
                      />
                    ) : (
                      <span className="text-sm font-medium text-walnut-brown/70">
                        Pricing unavailable
                      </span>
                    )}
                    {activeVariant?.sku && (
                      <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-walnut-brown/60">
                        SKU: {activeVariant.sku}
                      </p>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${stockMeta.badgeClass}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${stockMeta.dotClass}`} />
                    <span>{availabilityLabel}</span>
                  </span>
                </div>

                {/* Interactive Weight Selector */}
                {variants.length > 0 && (
                  <div className="mt-6">
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-walnut-brown/75">
                        Select Pack Weight
                      </p>
                      {weightTierSummary && (
                        <span className="text-[11px] font-medium text-walnut-brown/65">
                          {weightTierSummary}
                        </span>
                      )}
                    </div>

                    <WeightVariantSelector
                      variants={variants}
                      selectedVariant={safeVariantIndex}
                      masterAvailable={masterAvailable}
                      size="md"
                      disableUnavailable
                      ariaLabel="Weight pack options"
                      onSelectVariant={handleSelectVariant}
                    />

                    <p className="mt-2.5 text-xs text-walnut-brown/70">
                      Each pack option carries its own store-configured price and
                      stock status.
                    </p>
                  </div>
                )}

                {/* Quantity & Subtotal */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-walnut-brown/12 bg-warm-cream/45 px-4 py-3.5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-walnut-brown/70">
                      Quantity
                    </p>
                    <div className="mt-1.5">
                      <QuantitySelector
                        value={quantity}
                        min={1}
                        max={20}
                        disabled={isOutOfStock}
                        onChange={setQuantity}
                      />
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase tracking-wider text-walnut-brown/70">
                      Subtotal
                    </p>
                    <p className="price-tabular mt-1 text-xl font-bold text-walnut-brown">
                      {formatINR(computedSubtotal)}
                    </p>
                  </div>
                </div>

                {/* Out-of-Stock / Variant Unavailable Callout Banner */}
                {isOutOfStock && (
                  <div
                    role="status"
                    className="mt-5 rounded-2xl border border-orange-red/30 bg-orange-red/8 p-4"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-orange-red"
                        aria-hidden="true"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-orange-red">
                          Currently Out of Stock
                        </p>
                        {otherAvailableVariants.length > 0 ? (
                          <>
                            <p className="mt-1 text-xs leading-relaxed text-walnut-brown/85">
                              The{' '}
                              <span className="font-semibold text-walnut-brown">
                                {getVariantLabel(activeVariant)}
                              </span>{' '}
                              pack is temporarily unavailable. Switch to another
                              in-stock weight option below:
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {otherAvailableVariants.map(
                                ({ variant, index }) => (
                                  <SecondaryButton
                                    key={
                                      variant._id ||
                                      variant.sku ||
                                      getVariantLabel(variant) ||
                                      index
                                    }
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      handleSelectVariant(variant, index)
                                    }
                                  >
                                    Select {getVariantLabel(variant)} (
                                    {formatINR(variant.price)})
                                  </SecondaryButton>
                                )
                              )}
                            </div>
                          </>
                        ) : (
                          <>
                            <p className="mt-1 text-xs leading-relaxed text-walnut-brown/85">
                              {product.name} is currently unavailable at our
                              Chunar counter. Explore our full menu or view
                              related sweets below.
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <SecondaryButton
                                size="sm"
                                variant="outline"
                                onClick={() => navigate(CUSTOMER_ROUTES.SHOP)}
                              >
                                Explore All Sweets
                              </SecondaryButton>
                              {relatedProducts.length > 0 && (
                                <a
                                  href="#related-sweets"
                                  className="focus-heritage inline-flex h-9 items-center rounded-xl border border-walnut-brown/20 bg-pure-white px-3.5 text-xs font-semibold text-walnut-brown transition-colors hover:border-sage-green hover:bg-warm-cream"
                                >
                                  View Related Sweets
                                </a>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Primary & Secondary CTAs */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <PrimaryButton
                    size="lg"
                    variant="amber"
                    fullWidth
                    disabled={isOutOfStock}
                    onClick={handlePrimaryAddToCart}
                    leftIcon={
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    }
                  >
                    {isOutOfStock ? 'Currently Out of Stock' : 'Add to Cart'}
                  </PrimaryButton>

                  <SecondaryButton
                    size="lg"
                    variant="outline"
                    fullWidth
                    onClick={() => navigate(CUSTOMER_ROUTES.CART)}
                    rightIcon={
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    }
                  >
                    View Cart
                  </SecondaryButton>
                </div>

                {product.isPlaceholder && (
                  <p className="mt-4 inline-flex items-start gap-2 text-xs text-walnut-brown/70">
                    <Info
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-green"
                      aria-hidden="true"
                    />
                    <span>
                      Illustrative product entry — final weight tiers, shelf-life
                      details, and pricing await shop owner confirmation.
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Product Ingredients, Allergens, Freshness & Storage Details */}
      <section className="pt-8 sm:pt-10">
        <Container>
          <ProductSpecifications product={product} />
        </Container>
      </section>

      {/* Related Sweets Section */}
      {relatedProducts.length > 0 && (
        <section
          id="related-sweets"
          aria-label="Related Sweets"
          className="mt-14 border-t border-walnut-brown/12 bg-pure-white py-12 sm:mt-16 sm:py-16"
        >
          <Container>
            <SectionHeading
              eyebrow={categoryLabel}
              title="You May Also Enjoy"
              subtitle="Explore more freshly prepared traditional sweets from our Chunar counter."
              align="center"
            />

            <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((relatedItem) => (
                <ProductCard
                  key={relatedItem._id || relatedItem.slug || relatedItem.name}
                  product={relatedItem}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Add-to-Cart Feedback Toast */}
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
                onClose={dismissToast}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ProductDetailPage;
