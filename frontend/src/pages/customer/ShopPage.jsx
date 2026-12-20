import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  Check,
  Info,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  Badge,
  Container,
  EmptyState,
  ErrorState,
  Input,
  ProductCard,
  ProductGridSkeleton,
  SecondaryButton,
  SectionHeading,
  Select,
  ToastNotification,
} from '../../components/index.js';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import {
  CATALOG_SORT_OPTIONS,
  getProductStartingPrice,
  isProductInStock,
  matchesProductCategory,
  PLACEHOLDER_CATEGORIES,
  PLACEHOLDER_PRODUCTS,
  sortCatalogProducts,
} from '../../utils/placeholderCatalog.js';
import { useCart } from '../../hooks/useCart.js';
import { useCartFeedback } from '../../hooks/useCartFeedback.js';

const PRICE_RANGE_OPTIONS = [
  { value: 'all', label: 'All Prices' },
  { value: 'under-300', label: 'Under ₹300' },
  { value: '300-600', label: '₹300 – ₹600' },
  { value: 'above-600', label: 'Above ₹600' },
];

function matchesPriceRange(product, rangeKey) {
  if (rangeKey === 'all') {
    return true;
  }
  const startingPrice = getProductStartingPrice(product);
  if (rangeKey === 'under-300') {
    return startingPrice < 300;
  }
  if (rangeKey === '300-600') {
    return startingPrice >= 300 && startingPrice <= 600;
  }
  if (rangeKey === 'above-600') {
    return startingPrice > 600;
  }
  return true;
}

function ShopFilterControls({
  categories,
  categoryCounts,
  totalCount,
  selectedCategory,
  onSelectCategory,
  priceRange,
  onSelectPriceRange,
  inStockOnly,
  onToggleInStock,
  hasActiveFilters,
  onResetFilters,
}) {
  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div>
        <h3 className="font-display text-base font-semibold text-walnut-brown">
          Categories
        </h3>
        <div className="mt-3 space-y-1.5">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`focus-heritage flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
              selectedCategory === 'all'
                ? 'bg-walnut-brown font-semibold text-pure-white'
                : 'text-walnut-brown/85 hover:bg-warm-cream hover:text-walnut-brown'
            }`}
          >
            <span>All Categories</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                selectedCategory === 'all'
                  ? 'bg-amber-glow text-walnut-brown'
                  : 'bg-warm-cream text-walnut-brown/75'
              }`}
            >
              {totalCount}
            </span>
          </button>

          {categories.map((category) => {
            const isSelected = selectedCategory === category.slug;
            const count = categoryCounts[category.slug] || 0;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => onSelectCategory(category.slug)}
                aria-pressed={isSelected}
                className={`focus-heritage flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  isSelected
                    ? 'bg-walnut-brown font-semibold text-pure-white'
                    : 'text-walnut-brown/85 hover:bg-warm-cream hover:text-walnut-brown'
                }`}
              >
                <span className="truncate pr-2">{category.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                    isSelected
                      ? 'bg-amber-glow text-walnut-brown'
                      : 'bg-warm-cream text-walnut-brown/75'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="border-t border-walnut-brown/12 pt-5">
        <h3 className="font-display text-base font-semibold text-walnut-brown">
          Starting Pack Price
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRICE_RANGE_OPTIONS.map((option) => {
            const isSelected = priceRange === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onSelectPriceRange(option.value)}
                aria-pressed={isSelected}
                className={`focus-heritage cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'border-amber-glow bg-amber-glow text-walnut-brown'
                    : 'border-walnut-brown/20 bg-warm-cream/45 text-walnut-brown hover:border-sage-green hover:bg-warm-cream'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability Toggle */}
      <div className="border-t border-walnut-brown/12 pt-5">
        <h3 className="font-display text-base font-semibold text-walnut-brown">
          Availability
        </h3>
        <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-walnut-brown/15 bg-warm-cream/40 px-3.5 py-2.5 transition-colors hover:border-sage-green/60">
          <span className="flex items-center gap-2.5 text-sm font-medium text-walnut-brown">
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
          </span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => onToggleInStock(event.target.checked)}
            className="sr-only"
          />
        </label>
      </div>

      {/* Clear All Filters */}
      {hasActiveFilters && (
        <div className="border-t border-walnut-brown/12 pt-5">
          <SecondaryButton
            variant="outline"
            size="sm"
            fullWidth
            onClick={onResetFilters}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Clear Filters
          </SecondaryButton>
        </div>
      )}
    </div>
  );
}

/**
 * Full Customer Shop Catalogue page (/shop).
 * Synchronizes ?q= navbar searches cleanly with category, price, availability, and sort controls.
 */
export function ShopPage({
  products,
  categories,
  onAddToCart,
  isLoading = false,
  error = null,
  onRetry,
}) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';

  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const prevUrlQueryRef = useRef(urlQuery);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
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
  const isShowingPlaceholders = resolvedProducts.some(
    (item) => item?.isPlaceholder
  );

  useEffect(() => {
    const previousTitle = document.title;
    document.title =
      'Shop All Sweets & Namkeen | Ramesh Sweet Shop — Chunar, Mirzapur';

    return () => {
      document.title = previousTitle;
    };
  }, []);

  // Keep search input synchronized when navbar search updates ?q=
  useEffect(() => {
    if (urlQuery !== prevUrlQueryRef.current) {
      prevUrlQueryRef.current = urlQuery;
      setSearchTerm(urlQuery);
    }
  }, [urlQuery]);

  const categoryCounts = useMemo(() => {
    return resolvedProducts.reduce((acc, product) => {
      const slug = product?.categorySlug;
      if (slug) {
        acc[slug] = (acc[slug] || 0) + 1;
      }
      return acc;
    }, {});
  }, [resolvedProducts]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    const trimmed = value.trim();
    prevUrlQueryRef.current = trimmed;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) {
          next.set('q', trimmed);
        } else {
          next.delete('q');
        }
        return next;
      },
      { replace: true }
    );
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    prevUrlQueryRef.current = '';
    setSelectedCategory('all');
    setPriceRange('all');
    setInStockOnly(false);
    setSortBy('featured');
    setIsMobileFiltersOpen(false);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('q');
        return next;
      },
      { replace: true }
    );
  };

  const filteredProducts = useMemo(() => {
    const queryLower = searchTerm.trim().toLowerCase();

    const filtered = resolvedProducts.filter((product) => {
      if (!matchesProductCategory(product, selectedCategory)) {
        return false;
      }

      if (!matchesPriceRange(product, priceRange)) {
        return false;
      }

      if (inStockOnly && !isProductInStock(product)) {
        return false;
      }

      if (queryLower) {
        const searchableText = [
          product?.name,
          product?.categoryName,
          product?.shortDescription,
          product?.description,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!searchableText.includes(queryLower)) {
          return false;
        }
      }

      return true;
    });

    return sortCatalogProducts(filtered, sortBy);
  }, [
    resolvedProducts,
    searchTerm,
    selectedCategory,
    priceRange,
    inStockOnly,
    sortBy,
  ]);

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const hasAnyFilterOrSearch =
    activeFilterCount > 0 ||
    searchTerm.trim().length > 0 ||
    sortBy !== 'featured';

  const activeCategoryName = useMemo(() => {
    if (selectedCategory === 'all') {
      return '';
    }
    const found = resolvedCategories.find((c) => c.slug === selectedCategory);
    return found?.name || selectedCategory;
  }, [resolvedCategories, selectedCategory]);

  const activePriceLabel = useMemo(() => {
    if (priceRange === 'all') {
      return '';
    }
    const found = PRICE_RANGE_OPTIONS.find((opt) => opt.value === priceRange);
    return found?.label || priceRange;
  }, [priceRange]);

  const emptyStateDescription = useMemo(() => {
    if (resolvedProducts.length === 0) {
      return 'Our sweet catalogue is currently being updated. Please check back shortly or return to our homepage.';
    }

    const activeCriteria = [
      searchTerm.trim() ? `search "${searchTerm.trim()}"` : null,
      activeCategoryName ? `category "${activeCategoryName}"` : null,
      activePriceLabel ? `price "${activePriceLabel}"` : null,
      inStockOnly ? 'In Stock Only' : null,
    ].filter(Boolean);

    if (activeCriteria.length === 0) {
      return 'No sweets matched your selection right now.';
    }

    return `No sweets matched your current selection (${activeCriteria.join(', ')}). Reset filters to view all sweets.`;
  }, [
    resolvedProducts.length,
    searchTerm,
    activeCategoryName,
    activePriceLabel,
    inStockOnly,
  ]);

  const errorMessage =
    typeof error === 'string'
      ? error
      : error?.message ||
        'We ran into an issue loading our sweets catalogue. Please try again.';

  return (
    <div className="w-full bg-warm-cream pb-16">
      {/* Warm Heritage Catalogue Banner */}
      <section className="border-b border-walnut-brown/12 bg-pure-white py-10 sm:py-12">
        <Container>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Freshly Prepared • Chunar, Mirzapur"
              title="Our Sweets & Savouries"
              subtitle="Explore pure vegetarian Indian mithai, dry-fruit specialities, crisp namkeen, and festive gift packs available in flexible weight portions."
              align="left"
            />

            <div className="shrink-0">
              {isLoading ? (
                <Badge variant="cream" size="md">
                  Loading Menu...
                </Badge>
              ) : (
                <Badge variant="sage" size="md">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'Product' : 'Products'} Shown
                </Badge>
              )}
            </div>
          </div>

          {isShowingPlaceholders && (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-sage-green/35 bg-sage-surface/40 px-4 py-3 text-xs font-medium text-walnut-brown/85 sm:items-center">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-sage-green sm:mt-0"
                aria-hidden="true"
              />
              <span>
                Illustrative catalogue &amp; sample pricing shown during
                development — final product list, weight tiers, and shop prices
                are pending confirmation from the Ramesh Sweet Shop owner.
              </span>
            </div>
          )}
        </Container>
      </section>

      {/* Main Catalogue Workspace */}
      <section className="pt-8 sm:pt-10">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Desktop Filter Sidebar */}
            <aside
              aria-label="Product filters"
              className="hidden lg:col-span-3 lg:block"
            >
              <div className="surface-card p-5 lg:sticky lg:top-32">
                <ShopFilterControls
                  categories={resolvedCategories}
                  categoryCounts={categoryCounts}
                  totalCount={resolvedProducts.length}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  priceRange={priceRange}
                  onSelectPriceRange={setPriceRange}
                  inStockOnly={inStockOnly}
                  onToggleInStock={setInStockOnly}
                  hasActiveFilters={hasAnyFilterOrSearch}
                  onResetFilters={handleResetFilters}
                />
              </div>
            </aside>

            {/* Right Content: Search, Sort, Mobile Filter Drawer & Grid */}
            <div className="lg:col-span-9">
              {/* Toolbar */}
              <div className="surface-card p-4 sm:p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                  {/* Inline Search */}
                  <div className="flex-1">
                    <Input
                      name="shop-search"
                      type="search"
                      value={searchTerm}
                      onChange={(event) =>
                        handleSearchChange(event.target.value)
                      }
                      placeholder="Search Kaju Katli, Ladoo, Namkeen, Gift Box..."
                      aria-label="Search sweets and namkeen"
                      leftIcon={<Search className="h-4 w-4" />}
                      rightElement={
                        searchTerm ? (
                          <button
                            type="button"
                            onClick={() => handleSearchChange('')}
                            aria-label="Clear search query"
                            className="focus-heritage inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-walnut-brown/65 transition-colors hover:bg-warm-cream hover:text-walnut-brown"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        ) : null
                      }
                    />
                  </div>

                  {/* Mobile Filters Button + Sort Control */}
                  <div className="flex items-center gap-3">
                    <SecondaryButton
                      variant="outline"
                      size="md"
                      onClick={() =>
                        setIsMobileFiltersOpen((previous) => !previous)
                      }
                      aria-expanded={isMobileFiltersOpen}
                      aria-controls="mobile-shop-filters"
                      leftIcon={
                        <SlidersHorizontal
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                      }
                      className="lg:hidden"
                    >
                      <span>Filters</span>
                      {activeFilterCount > 0 && (
                        <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-glow px-1.5 text-[11px] font-bold text-walnut-brown">
                          {activeFilterCount}
                        </span>
                      )}
                    </SecondaryButton>

                    <div className="w-full min-w-[180px] sm:w-52">
                      <Select
                        name="shop-sort"
                        aria-label="Sort products"
                        value={sortBy}
                        onChange={(event) => setSortBy(event.target.value)}
                        options={CATALOG_SORT_OPTIONS}
                      />
                    </div>
                  </div>
                </div>

                {/* Mobile Collapsible Filter Panel */}
                {isMobileFiltersOpen && (
                  <div
                    id="mobile-shop-filters"
                    className="mt-4 border-t border-walnut-brown/12 pt-5 lg:hidden"
                  >
                    <ShopFilterControls
                      categories={resolvedCategories}
                      categoryCounts={categoryCounts}
                      totalCount={resolvedProducts.length}
                      selectedCategory={selectedCategory}
                      onSelectCategory={(slug) => {
                        setSelectedCategory(slug);
                        setIsMobileFiltersOpen(false);
                      }}
                      priceRange={priceRange}
                      onSelectPriceRange={setPriceRange}
                      inStockOnly={inStockOnly}
                      onToggleInStock={setInStockOnly}
                      hasActiveFilters={hasAnyFilterOrSearch}
                      onResetFilters={handleResetFilters}
                    />
                  </div>
                )}

                {/* Results Metadata & Active Filter Chips */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-walnut-brown/10 pt-3 text-xs text-walnut-brown/75">
                  <p>
                    Showing{' '}
                    <span className="font-semibold text-walnut-brown">
                      {filteredProducts.length}
                    </span>{' '}
                    of{' '}
                    <span className="font-semibold text-walnut-brown">
                      {resolvedProducts.length}
                    </span>{' '}
                    items
                    {searchTerm.trim() ? (
                      <>
                        {' '}
                        for{' '}
                        <span className="font-semibold text-walnut-brown">
                          &ldquo;{searchTerm.trim()}&rdquo;
                        </span>
                      </>
                    ) : null}
                  </p>

                  {hasAnyFilterOrSearch && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="focus-heritage inline-flex cursor-pointer items-center gap-1 rounded font-semibold text-sage-green transition-colors hover:text-walnut-brown"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset all filters</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Loading Skeleton, Error Recovery, Product Grid, or Empty State */}
              {error ? (
                <div className="mt-8">
                  <ErrorState
                    title="Unable to Load Sweets Catalogue"
                    message={errorMessage}
                    onRetry={onRetry || (() => window.location.reload())}
                  />
                </div>
              ) : isLoading ? (
                <ProductGridSkeleton
                  count={6}
                  columnsClass="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
                />
              ) : filteredProducts.length > 0 ? (
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((product) => (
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
                    icon={SearchX}
                    title={
                      resolvedProducts.length === 0
                        ? 'Sweet Catalogue Being Updated'
                        : 'No Sweets Match Your Filters'
                    }
                    description={emptyStateDescription}
                    actionLabel={
                      hasAnyFilterOrSearch ? 'Reset All Filters' : 'Return Home'
                    }
                    onAction={
                      hasAnyFilterOrSearch
                        ? handleResetFilters
                        : () => navigate(CUSTOMER_ROUTES.HOME)
                    }
                    secondaryActionLabel={
                      hasAnyFilterOrSearch ? 'Back to Home' : undefined
                    }
                    onSecondaryAction={
                      hasAnyFilterOrSearch
                        ? () => navigate(CUSTOMER_ROUTES.HOME)
                        : undefined
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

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

export default ShopPage;
