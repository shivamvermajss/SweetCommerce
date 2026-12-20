import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  Check,
  ChevronRight,
  FolderSearch,
  Info,
  PackageOpen,
  RotateCcw,
} from 'lucide-react';
import {
  Badge,
  Container,
  EmptyState,
  ErrorState,
  HeritageDivider,
  ProductCard,
  ProductGridSkeleton,
  Select,
  ToastNotification,
} from '../../components/index.js';
import { useCart } from '../../hooks/useCart.js';
import { useCartFeedback } from '../../hooks/useCartFeedback.js';
import {
  CUSTOMER_ROUTES,
  getCategoryPath,
} from '../../routes/routePaths.js';
import {
  CATALOG_SORT_OPTIONS,
  isProductInStock,
  matchesProductCategory,
  PLACEHOLDER_CATEGORIES,
  PLACEHOLDER_PRODUCTS,
  sortCatalogProducts,
} from '../../utils/placeholderCatalog.js';

/**
 * Dynamic Category Listing page (/category/:slug).
 * Displays category-filtered sweets, breadcrumbs, quick category switcher pills,
 * availability & sort controls, and graceful unknown-slug fallback handling.
 */
export function CategoryPage({
  products,
  categories,
  onAddToCart,
  isLoading = false,
  error = null,
  onRetry,
}) {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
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

  const decodedSlug = slug ? decodeURIComponent(String(slug)).trim().toLowerCase() : '';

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

  const activeCategory = useMemo(
    () =>
      resolvedCategories.find(
        (cat) => String(cat?.slug || '').trim().toLowerCase() === decodedSlug
      ) || null,
    [resolvedCategories, decodedSlug]
  );

  // Reset local filter & sort controls whenever the route slug changes
  useEffect(() => {
    setInStockOnly(false);
    setSortBy('featured');
  }, [decodedSlug]);

  // Dynamic page title per category
  useEffect(() => {
    const previousTitle = document.title;
    document.title = activeCategory
      ? `${activeCategory.name} | Ramesh Sweet Shop — Chunar, Mirzapur`
      : 'Category Not Found | Ramesh Sweet Shop — Chunar, Mirzapur';

    return () => {
      document.title = previousTitle;
    };
  }, [activeCategory]);

  const categoryProducts = useMemo(() => {
    if (!activeCategory) {
      return [];
    }
    return resolvedProducts.filter((product) =>
      matchesProductCategory(product, activeCategory.slug)
    );
  }, [resolvedProducts, activeCategory]);

  const visibleProducts = useMemo(() => {
    const filtered = inStockOnly
      ? categoryProducts.filter((product) => isProductInStock(product))
      : categoryProducts;

    return sortCatalogProducts(filtered, sortBy);
  }, [categoryProducts, inStockOnly, sortBy]);

  const isShowingPlaceholders = categoryProducts.some(
    (item) => item?.isPlaceholder
  );

  const hasActiveControls = inStockOnly || sortBy !== 'featured';

  const handleResetControls = () => {
    setInStockOnly(false);
    setSortBy('featured');
  };

  if (error) {
    return (
      <div className="w-full bg-warm-cream py-16 sm:py-24">
        <Container>
          <ErrorState
            title="Unable to Load Category"
            message={
              typeof error === 'string'
                ? error
                : error?.message ||
                  'We encountered an issue loading sweets for this category. Please try again.'
            }
            onRetry={onRetry || (() => window.location.reload())}
          />
        </Container>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full bg-warm-cream pb-16">
        <section className="border-b border-walnut-brown/12 bg-pure-white py-8 sm:py-11">
          <Container>
            <div className="space-y-3">
              <div className="h-3.5 w-44 animate-pulse rounded bg-warm-cream" />
              <div className="h-9 w-64 animate-pulse rounded-xl bg-warm-cream" />
              <div className="h-4 w-full max-w-xl animate-pulse rounded bg-warm-cream/80" />
            </div>
          </Container>
        </section>
        <section className="pt-8 sm:pt-10">
          <Container>
            <ProductGridSkeleton
              count={6}
              columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            />
          </Container>
        </section>
      </div>
    );
  }

  if (!activeCategory) {
    return (
      <div className="w-full bg-warm-cream py-16 sm:py-24">
        <Container>
          <EmptyState
            icon={FolderSearch}
            title="Category Not Found"
            description={`We could not find a sweet category matching "${slug || ''}". Explore our full sweet menu or return to the homepage.`}
            actionLabel="Explore All Sweets"
            onAction={() => navigate(CUSTOMER_ROUTES.SHOP)}
            secondaryActionLabel="Return Home"
            onSecondaryAction={() => navigate(CUSTOMER_ROUTES.HOME)}
          />
        </Container>
      </div>
    );
  }

  return (
    <div className="w-full bg-warm-cream pb-16">
      {/* Category Header, Breadcrumbs & Quick-Switch Pills */}
      <section className="border-b border-walnut-brown/12 bg-pure-white py-8 sm:py-11">
        <Container>
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-walnut-brown/70"
          >
            <Link
              to={CUSTOMER_ROUTES.HOME}
              className="focus-heritage rounded transition-colors hover:text-sage-green"
            >
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-walnut-brown/45" aria-hidden="true" />
            <Link
              to={CUSTOMER_ROUTES.SHOP}
              className="focus-heritage rounded transition-colors hover:text-sage-green"
            >
              Our Sweets
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-walnut-brown/45" aria-hidden="true" />
            <span
              aria-current="page"
              className="font-semibold text-walnut-brown"
            >
              {activeCategory.name}
            </span>
          </nav>

          {/* Category Title & Count */}
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow-label text-sage-green">
                Category Collection &bull; Chunar, Mirzapur
              </p>
              <h1 className="heading-section mt-1.5">{activeCategory.name}</h1>
              <HeritageDivider align="left" className="mt-3" />
              {activeCategory.description && (
                <p className="body-lead mt-3 max-w-2xl">
                  {activeCategory.description}
                </p>
              )}
            </div>

            <div className="shrink-0">
              <Badge variant="sage" size="md">
                {visibleProducts.length}{' '}
                {visibleProducts.length === 1 ? 'Product' : 'Products'} Available
              </Badge>
            </div>
          </div>

          {/* Placeholder Disclosure Note */}
          {isShowingPlaceholders && (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-sage-green/35 bg-sage-surface/40 px-4 py-3 text-xs font-medium text-walnut-brown/85 sm:items-center">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-sage-green sm:mt-0"
                aria-hidden="true"
              />
              <span>
                Sample sweets &amp; illustrative pricing shown during development —
                final category items, pack sizes, and rates are pending shop owner
                confirmation.
              </span>
            </div>
          )}

          {/* Horizontal Scrollable Quick-Switch Category Pill Bar */}
          <nav
            aria-label="Quick category switcher"
            className="mt-6 flex items-center gap-2 overflow-x-auto pb-1"
          >
            <Link
              to={CUSTOMER_ROUTES.SHOP}
              className="focus-heritage shrink-0 rounded-full border border-walnut-brown/20 bg-warm-cream/60 px-3.5 py-1.5 text-xs font-semibold text-walnut-brown transition-colors hover:border-sage-green hover:bg-warm-cream"
            >
              All Sweets
            </Link>

            {resolvedCategories.map((category) => {
              const isCurrent =
                String(category.slug).trim().toLowerCase() ===
                String(activeCategory.slug).trim().toLowerCase();

              return (
                <Link
                  key={category.slug}
                  to={getCategoryPath(category.slug)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`focus-heritage shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'border-amber-glow bg-amber-glow text-walnut-brown shadow-2xs'
                      : 'border-walnut-brown/15 bg-pure-white text-walnut-brown hover:border-sage-green hover:text-sage-green'
                  }`}
                >
                  {category.name}
                </Link>
              );
            })}
          </nav>
        </Container>
      </section>

      {/* Category Controls & Product Grid */}
      <section className="pt-8 sm:pt-10">
        <Container>
          {/* Availability & Sorting Toolbar */}
          <div className="surface-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-walnut-brown/15 bg-warm-cream/45 px-3.5 py-2 text-sm font-medium text-walnut-brown transition-colors hover:border-sage-green/60">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                    inStockOnly
                      ? 'border-sage-green bg-sage-green text-pure-white'
                      : 'border-walnut-brown/30 bg-pure-white text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>In Stock Only</span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(event) => setInStockOnly(event.target.checked)}
                  className="sr-only"
                />
              </label>

              <p className="text-xs text-walnut-brown/75 sm:text-sm">
                Showing{' '}
                <span className="font-semibold text-walnut-brown">
                  {visibleProducts.length}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-walnut-brown">
                  {categoryProducts.length}
                </span>{' '}
                items in {activeCategory.name}
              </p>

              {hasActiveControls && (
                <button
                  type="button"
                  onClick={handleResetControls}
                  className="focus-heritage inline-flex cursor-pointer items-center gap-1 rounded text-xs font-semibold text-sage-green transition-colors hover:text-walnut-brown"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="w-full sm:w-52">
              <Select
                name="category-sort"
                aria-label="Sort category products"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                options={CATALOG_SORT_OPTIONS}
              />
            </div>
          </div>

          {/* Grid or Empty Filter State */}
          {visibleProducts.length > 0 ? (
            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product._id || product.slug || product.name}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                icon={PackageOpen}
                title={`No Matching Sweets in ${activeCategory.name}`}
                description={
                  inStockOnly
                    ? `No currently in-stock sweets matched in ${activeCategory.name}. Reset filters or browse all sweets.`
                    : `No items are currently listed under ${activeCategory.name}. Explore our complete menu instead.`
                }
                actionLabel={
                  hasActiveControls
                    ? 'Reset All Filters'
                    : 'Explore All Sweets'
                }
                onAction={
                  hasActiveControls
                    ? handleResetControls
                    : () => navigate(CUSTOMER_ROUTES.SHOP)
                }
                secondaryActionLabel="Browse All Sweets"
                onSecondaryAction={() => navigate(CUSTOMER_ROUTES.SHOP)}
              />
            </div>
          )}
        </Container>
      </section>

      {/* Add-to-Cart Toast Feedback */}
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

export default CategoryPage;
