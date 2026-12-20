import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Info,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  EmptyState,
  Input,
  Modal,
  PrimaryButton,
  SecondaryButton,
  Select,
  ToastNotification,
  VariantEditor,
} from '../../components/index.js';
import {
  createEmptyWeightVariant,
  validateWeightVariants,
} from '../../components/admin/VariantEditor.jsx';
import {
  PLACEHOLDER_CATEGORIES,
  PLACEHOLDER_PRODUCTS,
} from '../../utils/placeholderCatalog.js';
import {
  formatWeightTierSummary,
  getStartingPrice,
  isVariantAvailable,
} from '../../utils/productPricing.js';
import {
  FIELD_BASE_CLASSES,
  formatINR,
  getFieldBorderClass,
} from '../../utils/uiHelpers.js';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function generateProductSlug(name = '') {
  return String(name ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isCatalogProductInStock(product) {
  if (!product || product.isAvailable === false) {
    return false;
  }
  const variants = Array.isArray(product.weightVariants)
    ? product.weightVariants
    : [];
  if (variants.length === 0) {
    return false;
  }
  return variants.some((variant) => isVariantAvailable(variant, true));
}

export function filterAdminProducts(
  products = [],
  { searchQuery = '', categorySlug = 'all', availability = 'all' } = {},
) {
  const safeList = Array.isArray(products) ? products : [];
  const normalizedQuery = String(searchQuery ?? '')
    .trim()
    .toLowerCase();

  return safeList.filter((product) => {
    if (!product || typeof product !== 'object') {
      return false;
    }

    if (categorySlug !== 'all' && product.categorySlug !== categorySlug) {
      return false;
    }

    const inStock = isCatalogProductInStock(product);
    if (availability === 'in_stock' && !inStock) {
      return false;
    }
    if (availability === 'out_of_stock' && inStock) {
      return false;
    }

    if (normalizedQuery) {
      const searchable = [
        product.name,
        product.slug,
        product.shortDescription,
        product.categoryName,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

function buildInitialProductForm(product = null, categories = PLACEHOLDER_CATEGORIES) {
  if (product) {
    const existingVariants = Array.isArray(product.weightVariants)
      ? product.weightVariants.map((variant) =>
          createEmptyWeightVariant({
            ...variant,
            label: variant.label || variant.weightLabel || '',
            stockCount:
              variant.stockCount !== undefined
                ? variant.stockCount
                : (variant.stock ?? 0),
          }),
        )
      : [createEmptyWeightVariant({ label: '250g', weightInGrams: 250 })];

    return {
      name: product.name || '',
      slug: product.slug || '',
      categorySlug: product.categorySlug || categories[0]?.slug || '',
      shortDescription: product.shortDescription || '',
      isFeatured: Boolean(product.isFeatured),
      isAvailable: product.isAvailable !== false,
      weightVariants: existingVariants,
    };
  }

  return {
    name: '',
    slug: '',
    categorySlug: categories[0]?.slug || '',
    shortDescription: '',
    isFeatured: false,
    isAvailable: true,
    weightVariants: [
      createEmptyWeightVariant({
        label: '250g',
        weightInGrams: 250,
        price: '',
        stockCount: 20,
      }),
    ],
  };
}

/**
 * Admin Product Management Page (/admin/products).
 * Provides search, category/availability filters, responsive products table,
 * Add/Edit modal with dynamic VariantEditor, and Delete confirmation modal.
 */
export function AdminProductsPage({
  initialProducts = PLACEHOLDER_PRODUCTS,
  categories = PLACEHOLDER_CATEGORIES,
}) {
  const safeCategories = Array.isArray(categories)
    ? categories
    : PLACEHOLDER_CATEGORIES;

  const [products, setProducts] = useState(() =>
    Array.isArray(initialProducts) ? initialProducts : [],
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  // Add / Edit Modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [hasManualSlugEdit, setHasManualSlugEdit] = useState(false);
  const [formState, setFormState] = useState(() =>
    buildInitialProductForm(null, safeCategories),
  );
  const [formErrors, setFormErrors] = useState({});
  const [variantRowErrors, setVariantRowErrors] = useState([]);

  // Delete Confirmation Modal state
  const [deletingProduct, setDeletingProduct] = useState(null);

  // Toast feedback state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Products | Ramesh Sweet Shop Owner Console';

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
    }, 4000);
  };

  const filteredProducts = useMemo(
    () =>
      filterAdminProducts(products, {
        searchQuery,
        categorySlug: categoryFilter,
        availability: availabilityFilter,
      }),
    [products, searchQuery, categoryFilter, availabilityFilter],
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== 'all' ||
    availabilityFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setAvailabilityFilter('all');
  };

  const handleOpenAddModal = () => {
    setEditingProductId(null);
    setHasManualSlugEdit(false);
    setFormState(buildInitialProductForm(null, safeCategories));
    setFormErrors({});
    setVariantRowErrors([]);
    setIsProductModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProductId(product._id || product.slug);
    setHasManualSlugEdit(true);
    setFormState(buildInitialProductForm(product, safeCategories));
    setFormErrors({});
    setVariantRowErrors([]);
    setIsProductModalOpen(true);
  };

  const handleCloseProductModal = () => {
    setIsProductModalOpen(false);
    setFormErrors({});
    setVariantRowErrors([]);
  };

  const handleFormFieldChange = (event) => {
    const { name, type, value, checked } = event.target;
    const nextVal = type === 'checkbox' ? checked : value;

    setFormState((prev) => {
      const updated = {
        ...prev,
        [name]: nextVal,
      };

      if (name === 'name' && !editingProductId && !hasManualSlugEdit) {
        updated.slug = generateProductSlug(nextVal);
      }

      return updated;
    });

    if (name === 'slug') {
      setHasManualSlugEdit(true);
    }

    setFormErrors((prev) => {
      if (!prev[name] && !(name === 'name' && prev.slug)) {
        return prev;
      }
      const next = { ...prev };
      delete next[name];
      if (name === 'name' && !editingProductId && !hasManualSlugEdit) {
        delete next.slug;
      }
      return next;
    });
  };

  const handleVariantsChange = (nextVariants) => {
    setFormState((prev) => ({
      ...prev,
      weightVariants: nextVariants,
    }));
    if (formErrors.weightVariants) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.weightVariants;
        return next;
      });
    }
    if (variantRowErrors.length > 0) {
      setVariantRowErrors([]);
    }
  };

  const handleSaveProduct = (event) => {
    event.preventDefault();

    const errors = {};
    const cleanName = formState.name.trim();
    const cleanSlug = generateProductSlug(formState.slug);
    const cleanDesc = formState.shortDescription.trim();

    if (cleanName.length < 2) {
      errors.name = 'Product name must be at least 2 characters.';
    }

    if (!cleanSlug || !SLUG_PATTERN.test(cleanSlug)) {
      errors.slug =
        'Enter a valid URL slug using lowercase letters, numbers, and hyphens.';
    } else {
      const duplicateSlug = products.some((item) => {
        const itemId = item._id || item.slug;
        return item.slug === cleanSlug && itemId !== editingProductId;
      });
      if (duplicateSlug) {
        errors.slug = 'Another product already uses this slug.';
      }
    }

    if (!formState.categorySlug) {
      errors.categorySlug = 'Please select a category.';
    }

    if (cleanDesc.length < 10) {
      errors.shortDescription =
        'Please provide a concise description (at least 10 characters).';
    }

    const variantValidation = validateWeightVariants(formState.weightVariants);
    setVariantRowErrors(variantValidation.rowErrors);
    if (!variantValidation.isValid) {
      errors.weightVariants = variantValidation.summaryError;
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const matchedCategory = safeCategories.find(
      (cat) => cat.slug === formState.categorySlug,
    );
    const normalizedVariants = formState.weightVariants.map((variant, idx) => {
      const label = String(variant.label ?? variant.weightLabel ?? '').trim();
      const stockNum = Number(
        variant.stockCount !== undefined ? variant.stockCount : variant.stock,
      );
      const gramsNum =
        variant.weightInGrams !== '' && variant.weightInGrams !== undefined
          ? Number(variant.weightInGrams)
          : undefined;
      return {
        _id: variant._id || `${cleanSlug}-var-${idx + 1}`,
        label,
        weightLabel: label,
        ...(gramsNum ? { weightInGrams: gramsNum } : {}),
        price: Number(variant.price),
        stock: stockNum,
        stockCount: stockNum,
        isAvailable: variant.isAvailable !== false,
      };
    });

    if (editingProductId) {
      setProducts((prev) =>
        prev.map((item) => {
          const itemId = item._id || item.slug;
          if (itemId !== editingProductId) {
            return item;
          }
          return {
            ...item,
            name: cleanName,
            slug: cleanSlug,
            categorySlug: formState.categorySlug,
            categoryName: matchedCategory?.name || item.categoryName || '',
            shortDescription: cleanDesc,
            isFeatured: Boolean(formState.isFeatured),
            isAvailable: Boolean(formState.isAvailable),
            weightVariants: normalizedVariants,
          };
        }),
      );

      showToast({
        type: 'success',
        title: 'Product Updated (Preview)',
        message: `Updated "${cleanName}" in preview catalog state.`,
      });
    } else {
      const newProduct = {
        _id: `preview-product-${Date.now()}`,
        name: cleanName,
        slug: cleanSlug,
        categorySlug: formState.categorySlug,
        categoryName: matchedCategory?.name || '',
        shortDescription: cleanDesc,
        images: [],
        weightVariants: normalizedVariants,
        isAvailable: Boolean(formState.isAvailable),
        isFeatured: Boolean(formState.isFeatured),
        isPlaceholder: true,
      };

      setProducts((prev) => [newProduct, ...prev]);

      showToast({
        type: 'success',
        title: 'Product Added (Preview)',
        message: `Added "${cleanName}" with ${normalizedVariants.length} weight pack(s).`,
      });
    }

    setIsProductModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deletingProduct) {
      return;
    }
    const targetId = deletingProduct._id || deletingProduct.slug;
    const deletedName = deletingProduct.name;

    setProducts((prev) =>
      prev.filter((item) => (item._id || item.slug) !== targetId),
    );
    setDeletingProduct(null);

    showToast({
      type: 'info',
      title: 'Product Removed (Preview)',
      message: `Removed "${deletedName}" from preview catalog state.`,
    });
  };

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: 'All Categories' },
      ...safeCategories.map((cat) => ({ value: cat.slug, label: cat.name })),
    ],
    [safeCategories],
  );

  const modalCategoryOptions = useMemo(
    () => safeCategories.map((cat) => ({ value: cat.slug, label: cat.name })),
    [safeCategories],
  );

  const availabilityOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'in_stock', label: 'In Stock' },
    { value: 'out_of_stock', label: 'Out of Stock' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Preview Notice Card */}
      <section className="surface-card overflow-hidden border border-walnut-brown/12">
        <div className="bg-sage-surface/35 px-6 py-5 sm:px-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="heading-section text-walnut-brown">
                  Product Management
                </h2>
                <Badge variant="amber" size="sm">
                  UI Preview Mode
                </Badge>
              </div>
              <p className="body-default max-w-2xl text-walnut-brown/80">
                Manage your sweets, namkeen, and gift boxes along with
                independent weight-pack prices and stock counts.
              </p>
            </div>

            <PrimaryButton
              variant="moss"
              size="md"
              onClick={handleOpenAddModal}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              className="shrink-0"
            >
              Add Product
            </PrimaryButton>
          </div>
        </div>

        <div className="flex items-start gap-2.5 border-t border-walnut-brown/12 bg-pure-white px-6 py-3 text-xs leading-relaxed text-walnut-brown/80 sm:px-7">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
            aria-hidden="true"
          />
          <span>
            Edits update preview state only &mdash; live database persistence (
            <code>POST</code> / <code>PUT</code> / <code>DELETE</code>{' '}
            <code>/api/v1/products</code>) connects in Phase 17.
          </span>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section
        aria-label="Filter products"
        className="surface-card p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <Input
              label="Search Products"
              id="admin-products-search"
              name="search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by name, slug, or description..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="md:col-span-4">
            <Select
              label="Category"
              id="admin-products-category"
              name="category"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              options={categoryOptions}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              label="Availability"
              id="admin-products-availability"
              name="availability"
              value={availabilityFilter}
              onChange={(event) => setAvailabilityFilter(event.target.value)}
              options={availabilityOptions}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-walnut-brown/10 pt-3 text-xs text-walnut-brown/75">
          <span>
            Showing{' '}
            <strong className="tabular-nums text-walnut-brown">
              {filteredProducts.length}
            </strong>{' '}
            of{' '}
            <strong className="tabular-nums text-walnut-brown">
              {products.length}
            </strong>{' '}
            products
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="focus-heritage inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-semibold text-sage-green transition-colors hover:text-walnut-brown"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Responsive Products Table Card */}
      <section aria-label="Products catalog table" className="surface-card overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-6 sm:p-8">
            <EmptyState
              icon={Package}
              title={
                products.length === 0
                  ? 'No products in preview catalog'
                  : 'No matching products found'
              }
              description={
                products.length === 0
                  ? 'Add a new sweet or gift box product to start building your store catalog.'
                  : 'Try adjusting your search query, category selection, or availability filter.'
              }
              actionLabel={
                hasActiveFilters ? 'Reset Filters' : 'Add First Product'
              }
              onAction={
                hasActiveFilters ? handleResetFilters : handleOpenAddModal
              }
              className="border-dashed border-walnut-brown/20 bg-warm-cream/40 shadow-none"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-walnut-brown/12 text-left text-sm">
              <thead className="bg-warm-cream/75 text-xs font-semibold uppercase tracking-wider text-walnut-brown/80">
                <tr>
                  <th scope="col" className="px-5 py-3.5">
                    Product
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Weight Tiers
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Starting Price
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-walnut-brown/10 bg-pure-white">
                {filteredProducts.map((product) => {
                  const rowKey = product._id || product.slug;
                  const startingPrice = getStartingPrice(product);
                  const tierSummary = formatWeightTierSummary(
                    product.weightVariants,
                  );
                  const inStock = isCatalogProductInStock(product);
                  const firstImage = product.images?.[0];

                  return (
                    <tr
                      key={rowKey}
                      className="transition-colors hover:bg-warm-cream/40"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {firstImage ? (
                            <img
                              src={firstImage}
                              alt={product.name}
                              className="h-11 w-11 shrink-0 rounded-xl border border-walnut-brown/12 object-cover"
                            />
                          ) : (
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sage-green/35 bg-sage-surface/40 text-xs font-bold text-walnut-brown">
                              {product.name?.slice(0, 2).toUpperCase() || 'RS'}
                            </span>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-semibold text-walnut-brown">
                                {product.name}
                              </p>
                              {product.isFeatured && (
                                <Badge
                                  variant="amber"
                                  size="sm"
                                  icon={
                                    <Sparkles
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  }
                                >
                                  Featured
                                </Badge>
                              )}
                            </div>
                            <p className="mt-0.5 font-mono text-[11px] text-walnut-brown/65">
                              /{product.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-walnut-brown/85">
                        {product.categoryName || product.categorySlug}
                      </td>

                      <td className="px-4 py-4 text-xs text-walnut-brown/80">
                        {tierSummary || '—'}
                      </td>

                      <td className="price-tabular whitespace-nowrap px-4 py-4 font-semibold text-walnut-brown">
                        {formatINR(startingPrice)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        {inStock ? (
                          <Badge variant="sage" size="sm">
                            In Stock
                          </Badge>
                        ) : (
                          <Badge variant="urgent" size="sm">
                            Out of Stock
                          </Badge>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="focus-heritage inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-walnut-brown/15 bg-pure-white text-walnut-brown transition-colors hover:border-sage-green hover:bg-sage-surface/35"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            aria-label={`Delete ${product.name}`}
                            className="focus-heritage inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-walnut-brown/15 bg-pure-white text-orange-red transition-colors hover:border-orange-red hover:bg-orange-red/10"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isProductModalOpen}
        onClose={handleCloseProductModal}
        title={editingProductId ? 'Edit Product' : 'Add New Product'}
        subtitle="Configure storefront details, availability, and pack weights."
        size="lg"
        footer={
          <>
            <SecondaryButton
              variant="outline"
              size="sm"
              onClick={handleCloseProductModal}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              form="admin-product-form"
              variant="moss"
              size="sm"
            >
              {editingProductId ? 'Save Changes' : 'Create Product'}
            </PrimaryButton>
          </>
        }
      >
        <form
          id="admin-product-form"
          onSubmit={handleSaveProduct}
          noValidate
          className="space-y-5"
        >
          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <Input
              label="Product Name"
              id="product-form-name"
              name="name"
              type="text"
              value={formState.name}
              onChange={handleFormFieldChange}
              error={formErrors.name}
              placeholder="e.g. Kesar Kaju Katli"
              required
            />

            <Input
              label="URL Slug"
              id="product-form-slug"
              name="slug"
              type="text"
              value={formState.slug}
              onChange={handleFormFieldChange}
              error={formErrors.slug}
              placeholder="e.g. kesar-kaju-katli"
              helperText="Lowercase letters, numbers, and hyphens"
              required
            />
          </div>

          <Select
            label="Category"
            id="product-form-category"
            name="categorySlug"
            value={formState.categorySlug}
            onChange={handleFormFieldChange}
            options={modalCategoryOptions}
            error={formErrors.categorySlug}
            required
          />

          <div>
            <label
              htmlFor="product-form-description"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-walnut-brown"
            >
              Description{' '}
              <span className="text-orange-red" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id="product-form-description"
              name="shortDescription"
              rows={3}
              value={formState.shortDescription}
              onChange={handleFormFieldChange}
              placeholder="Describe ingredients, texture, and gifting appeal..."
              aria-invalid={Boolean(formErrors.shortDescription)}
              className={`h-auto py-2.5 ${FIELD_BASE_CLASSES} ${getFieldBorderClass(
                Boolean(formErrors.shortDescription),
              )}`.trim()}
            />
            {formErrors.shortDescription && (
              <p
                role="alert"
                className="mt-1.5 text-xs font-medium text-orange-red"
              >
                {formErrors.shortDescription}
              </p>
            )}
          </div>

          {/* Toggles Row */}
          <div className="flex flex-wrap gap-6 rounded-xl border border-walnut-brown/12 bg-warm-cream/55 px-4 py-3">
            <label
              htmlFor="product-form-available"
              className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-walnut-brown select-none"
            >
              <input
                id="product-form-available"
                name="isAvailable"
                type="checkbox"
                checked={formState.isAvailable}
                onChange={handleFormFieldChange}
                className="focus-heritage h-4 w-4 cursor-pointer rounded border-walnut-brown/30 accent-sage-green"
              />
              <span>In Stock (Master Available)</span>
            </label>

            <label
              htmlFor="product-form-featured"
              className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-walnut-brown select-none"
            >
              <input
                id="product-form-featured"
                name="isFeatured"
                type="checkbox"
                checked={formState.isFeatured}
                onChange={handleFormFieldChange}
                className="focus-heritage h-4 w-4 cursor-pointer rounded border-walnut-brown/30 accent-sage-green"
              />
              <span>Feature on Homepage / Best Sellers</span>
            </label>
          </div>

          <VariantEditor
            variants={formState.weightVariants}
            onChange={handleVariantsChange}
            rowErrors={variantRowErrors}
            error={formErrors.weightVariants}
          />
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        title="Delete Product?"
        subtitle="This removes the item from the preview catalog."
        size="sm"
        footer={
          <>
            <SecondaryButton
              variant="outline"
              size="sm"
              onClick={() => setDeletingProduct(null)}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              variant="urgent"
              size="sm"
              onClick={handleConfirmDelete}
            >
              Delete Product
            </PrimaryButton>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-walnut-brown/85">
          Are you sure you want to remove{' '}
          <strong className="text-walnut-brown">{deletingProduct?.name}</strong>{' '}
          and all of its weight-pack variants from the current preview list?
        </p>
      </Modal>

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

export default AdminProductsPage;
