import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  FolderTree,
  Image as ImageIcon,
  Info,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  EmptyState,
  Input,
  Modal,
  PrimaryButton,
  SecondaryButton,
  ToastNotification,
} from '../../components/index.js';
import {
  PLACEHOLDER_CATEGORIES,
  PLACEHOLDER_PRODUCTS,
} from '../../utils/placeholderCatalog.js';
import {
  FIELD_BASE_CLASSES,
  getFieldBorderClass,
} from '../../utils/uiHelpers.js';
import { generateProductSlug } from './AdminProductsPage.jsx';

export { generateProductSlug as generateCategorySlug };

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Computes live linked-product counts keyed by category slug from catalog products.
 *
 * @param {Array} [products=[]]
 * @returns {Record<string, number>}
 */
export function buildCategoryProductCountMap(products = PLACEHOLDER_PRODUCTS) {
  const safeProducts = Array.isArray(products) ? products : [];
  const counts = {};

  for (const product of safeProducts) {
    const slug = String(product?.categorySlug || '').trim();
    if (slug) {
      counts[slug] = (counts[slug] || 0) + 1;
    }
  }

  return counts;
}

/**
 * Filters categories by search query across name, slug, and description.
 *
 * @param {Array} [categories=[]]
 * @param {string} [searchQuery='']
 * @returns {Array}
 */
export function filterAdminCategories(categories = [], searchQuery = '') {
  const safeCategories = Array.isArray(categories) ? categories : [];
  const normalizedQuery = String(searchQuery ?? '')
    .trim()
    .toLowerCase();

  return safeCategories.filter((category) => {
    if (!category || typeof category !== 'object') {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [category.name, category.slug, category.description]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

function buildInitialCategoryForm(category = null, nextDisplayOrder = 1) {
  if (category) {
    return {
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || '',
      image: category.image || '',
      displayOrder: category.displayOrder ?? nextDisplayOrder,
      isActive: category.isActive !== false,
    };
  }

  return {
    name: '',
    slug: '',
    description: '',
    image: '',
    displayOrder: nextDisplayOrder,
    isActive: true,
  };
}

function isValidOptionalImageUrl(rawUrl = '') {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) {
    return true;
  }
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  );
}

/**
 * Admin Category Management Page (/admin/categories).
 * Renders searchable category table with dynamic linked-product counts,
 * one-click visibility toggle, Add/Edit modal with duplicate slug check,
 * and Delete confirmation modal with linked-product safeguard warning.
 */
export function AdminCategoriesPage({
  initialCategories = PLACEHOLDER_CATEGORIES,
  products = PLACEHOLDER_PRODUCTS,
}) {
  const [categories, setCategories] = useState(() =>
    Array.isArray(initialCategories) ? initialCategories : [],
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Add / Edit Modal state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingSlugKey, setEditingSlugKey] = useState(null);
  const [hasManualSlugEdit, setHasManualSlugEdit] = useState(false);
  const [formState, setFormState] = useState(() =>
    buildInitialCategoryForm(null, 1),
  );
  const [formErrors, setFormErrors] = useState({});

  // Delete Confirmation Modal state
  const [deletingCategory, setDeletingCategory] = useState(null);

  // Toast feedback state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Categories | Ramesh Sweet Shop Owner Console';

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

  const productCountMap = useMemo(
    () => buildCategoryProductCountMap(products),
    [products],
  );

  const filteredCategories = useMemo(
    () => filterAdminCategories(categories, searchQuery),
    [categories, searchQuery],
  );

  const activeCategoriesCount = useMemo(
    () => categories.filter((cat) => cat.isActive !== false).length,
    [categories],
  );

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleOpenAddModal = () => {
    const nextOrder =
      categories.reduce(
        (max, cat) => Math.max(max, Number(cat.displayOrder) || 0),
        0,
      ) + 1;

    setEditingSlugKey(null);
    setHasManualSlugEdit(false);
    setFormState(buildInitialCategoryForm(null, nextOrder));
    setFormErrors({});
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditModal = (category) => {
    setEditingSlugKey(category.slug);
    setHasManualSlugEdit(true);
    setFormState(
      buildInitialCategoryForm(category, category.displayOrder ?? 1),
    );
    setFormErrors({});
    setIsCategoryModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsCategoryModalOpen(false);
    setFormErrors({});
  };

  const handleFormFieldChange = (event) => {
    const { name, type, value, checked } = event.target;
    const nextVal = type === 'checkbox' ? checked : value;

    setFormState((prev) => {
      const updated = {
        ...prev,
        [name]: nextVal,
      };

      if (name === 'name' && !editingSlugKey && !hasManualSlugEdit) {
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
      if (name === 'name' && !editingSlugKey && !hasManualSlugEdit) {
        delete next.slug;
      }
      return next;
    });
  };

  const handleSaveCategory = (event) => {
    event.preventDefault();

    const errors = {};
    const cleanName = formState.name.trim();
    const cleanSlug = generateProductSlug(formState.slug);
    const cleanDescription = formState.description.trim();
    const cleanImage = String(formState.image ?? '').trim();
    const parsedOrder = Number(formState.displayOrder);

    if (cleanName.length < 2) {
      errors.name = 'Category name must be at least 2 characters.';
    }

    if (!cleanSlug || !SLUG_PATTERN.test(cleanSlug)) {
      errors.slug =
        'Enter a valid URL slug using lowercase letters, numbers, and hyphens.';
    } else {
      const duplicateExists = categories.some(
        (cat) => cat.slug === cleanSlug && cat.slug !== editingSlugKey,
      );
      if (duplicateExists) {
        errors.slug = 'Another category already uses this slug.';
      }
    }

    if (cleanDescription.length < 8) {
      errors.description =
        'Please provide a concise description (at least 8 characters).';
    }

    if (!isValidOptionalImageUrl(cleanImage)) {
      errors.image =
        'Enter a valid relative path (/...) or http(s):// image URL.';
    }

    if (
      !Number.isFinite(parsedOrder) ||
      !Number.isInteger(parsedOrder) ||
      parsedOrder < 1
    ) {
      errors.displayOrder = 'Display order must be a positive whole number.';
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const savedRecord = {
      name: cleanName,
      slug: cleanSlug,
      description: cleanDescription,
      image: cleanImage || null,
      displayOrder: parsedOrder,
      isActive: Boolean(formState.isActive),
    };

    if (editingSlugKey) {
      setCategories((prev) =>
        prev
          .map((cat) => (cat.slug === editingSlugKey ? savedRecord : cat))
          .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)),
      );

      showToast({
        type: 'success',
        title: 'Category Updated (Preview)',
        message: `Updated "${cleanName}" in preview catalog state.`,
      });
    } else {
      setCategories((prev) =>
        [...prev, savedRecord].sort(
          (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999),
        ),
      );

      showToast({
        type: 'success',
        title: 'Category Created (Preview)',
        message: `Added "${cleanName}" to storefront categories preview.`,
      });
    }

    setIsCategoryModalOpen(false);
  };

  const handleToggleVisibility = (category) => {
    const nextActive = category.isActive === false;
    setCategories((prev) =>
      prev.map((item) =>
        item.slug === category.slug ? { ...item, isActive: nextActive } : item,
      ),
    );

    showToast({
      type: 'info',
      title: nextActive ? 'Category Visible' : 'Category Hidden',
      message: `"${category.name}" is now ${nextActive ? 'active' : 'hidden'} in preview state.`,
    });
  };

  const handleConfirmDelete = () => {
    if (!deletingCategory) {
      return;
    }

    const removedName = deletingCategory.name;
    const removedSlug = deletingCategory.slug;

    setCategories((prev) => prev.filter((item) => item.slug !== removedSlug));
    setDeletingCategory(null);

    showToast({
      type: 'info',
      title: 'Category Removed (Preview)',
      message: `Removed "${removedName}" from preview categories.`,
    });
  };

  const deletingLinkedCount = deletingCategory
    ? productCountMap[deletingCategory.slug] || 0
    : 0;

  return (
    <div className="space-y-6">
      {/* Header & Preview Notice */}
      <section className="surface-card overflow-hidden border border-walnut-brown/12">
        <div className="bg-sage-surface/35 px-6 py-5 sm:px-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="heading-section text-walnut-brown">
                  Category Management
                </h2>
                <Badge variant="amber" size="sm">
                  UI Preview Mode
                </Badge>
              </div>
              <p className="body-default max-w-2xl text-walnut-brown/80">
                Organize sweet collections, URL slugs, display ordering, and
                storefront visibility across Ramesh Sweet Shop.
              </p>
            </div>

            <PrimaryButton
              variant="moss"
              size="md"
              onClick={handleOpenAddModal}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              className="shrink-0"
            >
              Add Category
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
            <code>/api/v1/categories</code>) connects in Phase 17.
          </span>
        </div>
      </section>

      {/* Search Toolbar */}
      <section
        aria-label="Search categories"
        className="surface-card p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-md">
            <Input
              label="Search Categories"
              id="admin-categories-search"
              name="search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by name, slug, or description..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="sage" size="md">
              <span className="tabular-nums">{activeCategoriesCount}</span>{' '}
              Active / <span className="tabular-nums">{categories.length}</span>{' '}
              Total
            </Badge>

            {searchQuery.trim() && (
              <SecondaryButton
                variant="outline"
                size="sm"
                onClick={handleClearSearch}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Clear Search
              </SecondaryButton>
            )}
          </div>
        </div>
      </section>

      {/* Responsive Categories Table Card */}
      <section
        aria-label="Categories list table"
        className="surface-card overflow-hidden"
      >
        {filteredCategories.length === 0 ? (
          <div className="p-6 sm:p-8">
            <EmptyState
              icon={FolderTree}
              title={
                categories.length === 0
                  ? 'No categories configured yet'
                  : 'No matching categories found'
              }
              description={
                categories.length === 0
                  ? 'Create a sweet or gift-box category to structure your storefront navigation.'
                  : 'Try searching with a different keyword or reset the search bar.'
              }
              actionLabel={
                searchQuery.trim() ? 'Reset Search' : 'Add First Category'
              }
              onAction={
                searchQuery.trim() ? handleClearSearch : handleOpenAddModal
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
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Description
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Linked Products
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
                {filteredCategories.map((category) => {
                  const linkedCount = productCountMap[category.slug] || 0;
                  const isActive = category.isActive !== false;

                  return (
                    <tr
                      key={category.slug}
                      className="transition-colors hover:bg-warm-cream/40"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-11 w-11 shrink-0 rounded-xl border border-walnut-brown/12 object-cover"
                            />
                          ) : (
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sage-green/35 bg-sage-surface/40 text-sage-green">
                              <FolderTree
                                className="h-5 w-5"
                                aria-hidden="true"
                              />
                            </span>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-walnut-brown">
                                {category.name}
                              </p>
                              {category.displayOrder !== undefined && (
                                <span className="rounded-md bg-warm-cream px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-walnut-brown/75">
                                  #{category.displayOrder}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 font-mono text-[11px] text-walnut-brown/65">
                              /{category.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-xs px-4 py-4 text-xs leading-relaxed text-walnut-brown/80">
                        <p className="line-clamp-2">{category.description}</p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <span className="inline-flex items-center gap-1 rounded-full border border-walnut-brown/15 bg-warm-cream px-2.5 py-1 text-xs font-semibold tabular-nums text-walnut-brown">
                          {linkedCount}{' '}
                          {linkedCount === 1 ? 'product' : 'products'}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        {isActive ? (
                          <Badge variant="sage" size="sm">
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="cream" size="sm">
                            Hidden
                          </Badge>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleVisibility(category)}
                            aria-label={
                              isActive
                                ? `Hide ${category.name}`
                                : `Show ${category.name}`
                            }
                            title={
                              isActive
                                ? 'Hide from storefront'
                                : 'Show on storefront'
                            }
                            className="focus-heritage inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-walnut-brown/15 bg-pure-white text-walnut-brown transition-colors hover:border-sage-green hover:bg-sage-surface/35"
                          >
                            {isActive ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(category)}
                            aria-label={`Edit ${category.name}`}
                            className="focus-heritage inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-walnut-brown/15 bg-pure-white text-walnut-brown transition-colors hover:border-sage-green hover:bg-sage-surface/35"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingCategory(category)}
                            aria-label={`Delete ${category.name}`}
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

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={handleCloseModal}
        title={editingSlugKey ? 'Edit Category' : 'Add New Category'}
        subtitle="Configure category identity, display order, and storefront visibility."
        size="md"
        footer={
          <>
            <SecondaryButton
              variant="outline"
              size="sm"
              onClick={handleCloseModal}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              form="admin-category-form"
              variant="moss"
              size="sm"
            >
              {editingSlugKey ? 'Save Changes' : 'Create Category'}
            </PrimaryButton>
          </>
        }
      >
        <form
          id="admin-category-form"
          onSubmit={handleSaveCategory}
          noValidate
          className="space-y-4"
        >
          <Input
            label="Category Name"
            id="category-form-name"
            name="name"
            type="text"
            value={formState.name}
            onChange={handleFormFieldChange}
            error={formErrors.name}
            placeholder="e.g. Bengali Sweets"
            required
          />

          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="URL Slug"
                id="category-form-slug"
                name="slug"
                type="text"
                value={formState.slug}
                onChange={handleFormFieldChange}
                error={formErrors.slug}
                placeholder="e.g. bengali-sweets"
                helperText="Unique lowercase slug"
                required
              />
            </div>

            <Input
              label="Display Order"
              id="category-form-order"
              name="displayOrder"
              type="number"
              min="1"
              step="1"
              value={formState.displayOrder}
              onChange={handleFormFieldChange}
              error={formErrors.displayOrder}
              required
            />
          </div>

          <div>
            <label
              htmlFor="category-form-description"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-walnut-brown"
            >
              Description{' '}
              <span className="text-orange-red" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id="category-form-description"
              name="description"
              rows={3}
              value={formState.description}
              onChange={handleFormFieldChange}
              placeholder="Briefly describe the sweets included in this collection..."
              aria-invalid={Boolean(formErrors.description)}
              className={`h-auto py-2.5 ${FIELD_BASE_CLASSES} ${getFieldBorderClass(
                Boolean(formErrors.description),
              )}`.trim()}
            />
            {formErrors.description && (
              <p
                role="alert"
                className="mt-1.5 text-xs font-medium text-orange-red"
              >
                {formErrors.description}
              </p>
            )}
          </div>

          <Input
            label="Image URL (Optional)"
            id="category-form-image"
            name="image"
            type="text"
            value={formState.image}
            onChange={handleFormFieldChange}
            error={formErrors.image}
            placeholder="Leave blank or enter image URL"
            helperText="Cloudinary drag-and-drop image upload connects in Phases 13 & 15."
            leftIcon={<ImageIcon className="h-4 w-4" />}
          />

          <label
            htmlFor="category-form-active"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-walnut-brown/12 bg-warm-cream/55 px-4 py-3 text-xs font-semibold text-walnut-brown select-none"
          >
            <input
              id="category-form-active"
              name="isActive"
              type="checkbox"
              checked={formState.isActive}
              onChange={handleFormFieldChange}
              className="focus-heritage h-4 w-4 cursor-pointer rounded border-walnut-brown/30 accent-sage-green"
            />
            <span>Active (visible on customer storefront)</span>
          </label>
        </form>
      </Modal>

      {/* Delete Confirmation Modal with Linked Products Safeguard */}
      <Modal
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        title="Delete Category?"
        subtitle="Confirm removing this category from preview catalog state."
        size="sm"
        footer={
          <>
            <SecondaryButton
              variant="outline"
              size="sm"
              onClick={() => setDeletingCategory(null)}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              variant="urgent"
              size="sm"
              onClick={handleConfirmDelete}
            >
              Delete Category
            </PrimaryButton>
          </>
        }
      >
        <div className="space-y-3">
          {deletingLinkedCount > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-orange-red/40 bg-orange-red/8 p-3 text-xs leading-relaxed text-orange-red"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>
                <strong>
                  {deletingLinkedCount}{' '}
                  {deletingLinkedCount === 1 ? 'product is' : 'products are'}{' '}
                  currently assigned to this category.
                </strong>{' '}
                Deleting it may leave linked products uncategorized until
                reassigned.
              </span>
            </div>
          )}

          <p className="text-sm leading-relaxed text-walnut-brown/85">
            Are you sure you want to remove{' '}
            <strong className="text-walnut-brown">
              {deletingCategory?.name}
            </strong>{' '}
            (<code>/{deletingCategory?.slug}</code>)?
          </p>
        </div>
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

export default AdminCategoriesPage;
