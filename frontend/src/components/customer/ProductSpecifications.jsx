import { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Info,
  Leaf,
  PackageCheck,
  Sparkles,
  Thermometer,
} from 'lucide-react';
import Badge from '../common/Badge.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const SPEC_TABS = [
  { key: 'all', label: 'All Specifications' },
  { key: 'ingredients', label: 'Ingredients & Allergens' },
  { key: 'storage', label: 'Freshness & Storage' },
];

function normalizeListOrText(value) {
  if (Array.isArray(value)) {
    const items = value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
    return { type: items.length > 0 ? 'list' : 'empty', items, text: '' };
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    return { type: 'text', items: [], text: value.trim() };
  }

  return { type: 'empty', items: [], text: '' };
}

/**
 * Structured product information cards & filter tabs displaying Key Ingredients,
 * Allergens, Freshness & Shelf Life, Preparation Info, and Storage Instructions
 * with graceful fallbacks for partial or pending owner metadata.
 */
export function ProductSpecifications({ product = {}, className = '' }) {
  const [activeTab, setActiveTab] = useState('all');

  const rawIngredients = product?.ingredients ?? product?.dietary?.ingredients;
  const rawAllergens = product?.allergens ?? product?.dietary?.allergens;

  const ingredients = normalizeListOrText(rawIngredients);
  const allergens = normalizeListOrText(rawAllergens);

  const isPureVeg = product?.dietary?.isPureVeg !== false;
  const shelfLife =
    product?.freshness?.shelfLife ||
    product?.freshness?.bestBefore ||
    product?.bestBefore ||
    product?.shelfLife ||
    '';
  const preparationInfo =
    product?.freshness?.preparationInfo ||
    product?.freshness?.preparationNote ||
    product?.preparationInfo ||
    '';
  const storageInstructions =
    product?.storageInstructions ||
    product?.freshness?.storageInstructions ||
    '';

  const showIngredientsSection =
    activeTab === 'all' || activeTab === 'ingredients';
  const showStorageSection = activeTab === 'all' || activeTab === 'storage';

  return (
    <section
      aria-label="Product Information and Specifications"
      className={`surface-card p-6 sm:p-8 ${className}`.trim()}
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <SectionHeading
          eyebrow="Quality & Dietary Details"
          title="Product Information & Care"
          subtitle="Ingredients, allergen advisories, freshness guidance, and proper storage tips for this sweet."
          align="left"
        />

        {/* Accessible Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter product specifications"
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-walnut-brown/12 bg-warm-cream/65 p-1.5"
        >
          {SPEC_TABS.map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.key)}
                className={`focus-heritage cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-pure-white text-walnut-brown shadow-xs'
                    : 'text-walnut-brown/75 hover:text-walnut-brown'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Owner Confirmation Notice */}
      {product?.isPlaceholder && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sage-green/35 bg-sage-surface/40 px-4 py-2.5 text-xs font-medium text-walnut-brown/85 sm:items-center">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-sage-green sm:mt-0"
            aria-hidden="true"
          />
          <span>
            Sample ingredients, allergen advisories, and shelf-life metadata
            shown during development — final product specifications will be
            confirmed with the shop owner before launch.
          </span>
        </div>
      )}

      {/* Specification Cards Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {showIngredientsSection && (
          <>
            {/* Key Ingredients Card */}
            <article className="rounded-2xl border border-walnut-brown/12 bg-warm-cream/40 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-glow/55 bg-amber-glow/25 text-walnut-brown">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-semibold text-walnut-brown">
                    Key Ingredients
                  </h3>
                </div>

                {isPureVeg && (
                  <Badge
                    variant="sage"
                    size="sm"
                    icon={<Leaf className="h-3 w-3 text-sage-green" aria-hidden="true" />}
                  >
                    Pure Veg
                  </Badge>
                )}
              </div>

              <div className="mt-4">
                {ingredients.type === 'list' && (
                  <ul className="flex flex-wrap gap-2">
                    {ingredients.items.map((item, idx) => (
                      <li
                        key={`${item}-${idx}`}
                        className="rounded-full border border-walnut-brown/15 bg-pure-white px-3 py-1 text-xs font-medium text-walnut-brown"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {ingredients.type === 'text' && (
                  <p className="body-default text-sm text-walnut-brown/85">
                    {ingredients.text}
                  </p>
                )}

                {ingredients.type === 'empty' && (
                  <p className="text-sm leading-relaxed text-walnut-brown/75">
                    Exact ingredient list will be updated upon owner
                    confirmation.
                  </p>
                )}
              </div>
            </article>

            {/* Allergen Information Card */}
            <article className="rounded-2xl border border-walnut-brown/12 bg-warm-cream/40 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      allergens.type !== 'empty'
                        ? 'border-orange-red/30 bg-orange-red/10 text-orange-red'
                        : 'border-amber-glow/55 bg-amber-glow/25 text-walnut-brown'
                    }`}
                  >
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-semibold text-walnut-brown">
                    Allergen Information
                  </h3>
                </div>

                {allergens.type !== 'empty' && (
                  <Badge variant="urgent" size="sm">
                    Allergen Notice
                  </Badge>
                )}
              </div>

              <div className="mt-4">
                {allergens.type === 'list' && (
                  <>
                    <ul className="flex flex-wrap gap-2">
                      {allergens.items.map((allergen, idx) => (
                        <li
                          key={`${allergen}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-orange-red/30 bg-orange-red/10 px-3 py-1 text-xs font-semibold text-orange-red"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-orange-red" />
                          <span>Contains {allergen}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs leading-relaxed text-walnut-brown/75">
                      Prepared in a traditional kitchen handling dairy, nuts,
                      and grains; please check with our counter for severe
                      allergies.
                    </p>
                  </>
                )}

                {allergens.type === 'text' && (
                  <p className="rounded-xl border border-orange-red/25 bg-orange-red/8 px-3.5 py-2.5 text-sm font-medium text-orange-red">
                    {allergens.text}
                  </p>
                )}

                {allergens.type === 'empty' && (
                  <p className="rounded-xl border border-sage-green/35 bg-pure-white px-3.5 py-2.5 text-sm font-medium text-walnut-brown/80">
                    Confirm allergen details with store before ordering.
                  </p>
                )}
              </div>
            </article>
          </>
        )}

        {showStorageSection && (
          <>
            {/* Freshness & Shelf Life Card */}
            <article className="rounded-2xl border border-sage-green/35 bg-sage-surface/45 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sage-green/40 bg-pure-white text-sage-green">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-semibold text-walnut-brown">
                    Freshness &amp; Shelf Life
                  </h3>
                </div>

                <Badge variant="sage" size="sm">
                  Fresh Batch
                </Badge>
              </div>

              <div className="mt-4 space-y-2.5 text-sm text-walnut-brown/85">
                <p>
                  <span className="font-semibold text-walnut-brown">
                    Shelf Life / Best Before:{' '}
                  </span>
                  <span>
                    {shelfLife ||
                      'Recommended consumption window confirmed at store counter'}
                  </span>
                </p>

                <p className="inline-flex items-start gap-2 text-xs leading-relaxed text-walnut-brown/80 sm:text-sm">
                  <PackageCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>
                    {preparationInfo ||
                      'Freshly prepared batch • 100% Pure Vegetarian'}
                  </span>
                </p>
              </div>
            </article>

            {/* Storage Instructions Card */}
            <article className="rounded-2xl border border-walnut-brown/12 bg-warm-cream/40 p-5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-walnut-brown/15 bg-pure-white text-walnut-brown">
                  <Thermometer className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="font-display text-base font-semibold text-walnut-brown">
                  Storage Instructions
                </h3>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-walnut-brown/85">
                {storageInstructions ||
                  'Store in a cool, dry place away from direct sunlight in an airtight container; refrigerate milk-based sweets promptly.'}
              </p>
            </article>
          </>
        )}
      </div>
    </section>
  );
}

export default ProductSpecifications;
