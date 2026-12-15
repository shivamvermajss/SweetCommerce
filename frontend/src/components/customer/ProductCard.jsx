import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Sparkles, Store } from 'lucide-react';
import { getProductPath } from '../../routes/routePaths.js';
import {
  getDefaultWeightVariantIndex,
  getVariantLabel,
  getVariantStock,
  isVariantAvailable,
} from '../../utils/productPricing.js';
import { getStockStatusMeta } from '../../utils/themeTokens.js';
import { Badge } from '../common/Badge.jsx';
import { PriceDisplay } from '../common/PriceDisplay.jsx';
import { PrimaryButton } from '../common/PrimaryButton.jsx';
import { WeightVariantSelector } from './WeightVariantSelector.jsx';
import { BUTTON_BASE_CLASSES, BUTTON_SIZE_CLASSES } from '../../utils/uiHelpers.js';
import { INTERACTION_TRANSITIONS, SHADOW_ELEVATIONS } from '../../utils/designSystem.js';

export function ProductCard({ product = {}, onAddToCart, className = '' }) {
  const variants = Array.isArray(product.weightVariants)
    ? product.weightVariants
    : [];
  const masterAvailable = product.isAvailable !== false;

  const [selectedIndex, setSelectedIndex] = useState(() =>
    getDefaultWeightVariantIndex(product)
  );
  const [imgError, setImgError] = useState(false);

  const safeIndex =
    variants.length > 0 ? Math.min(selectedIndex, variants.length - 1) : 0;
  const activeVariant = variants[safeIndex] || null;

  const firstImage = Array.isArray(product.images) ? product.images[0] : null;
  const imageUrl =
    typeof firstImage === 'string' ? firstImage : firstImage?.url || '';
  const imageAlt =
    (typeof firstImage === 'object' && firstImage?.alt) ||
    product.name ||
    'Ramesh Sweet Shop item';

  const variantStock = getVariantStock(activeVariant);
  const variantAvailable = isVariantAvailable(activeVariant, masterAvailable);
  const stockMeta = getStockStatusMeta(variantStock, variantAvailable);
  const isOutOfStock = !variantAvailable;

  const productHref = getProductPath(product.slug);
  const summaryText = product.shortDescription || product.description || '';
  const isPureVeg = product.dietary?.isPureVeg !== false;
  const shelfLife = product.freshness?.shelfLife;

  return (
    <article
      className={`surface-card group flex h-full flex-col overflow-hidden ${INTERACTION_TRANSITIONS.card} ${SHADOW_ELEVATIONS.cardHover} ${className}`.trim()}
    >
      <Link
        to={productHref}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-warm-cream focus-heritage"
      >
        {imageUrl && !imgError ? (
          <img
            src={imageUrl}
            alt={imageAlt}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover ${INTERACTION_TRANSITIONS.media}`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-warm-cream px-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pure-white text-amber-glow shadow-xs">
              <Store className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="font-sans text-[11px] font-medium text-walnut-brown/65">
              Product photo pending
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
          {isPureVeg && (
            <Badge
              variant="sage"
              size="sm"
              className="bg-pure-white/95 backdrop-blur-xs"
              icon={<span className="h-2 w-2 rounded-full bg-sage-green" />}
            >
              Pure Veg
            </Badge>
          )}

          {product.isFeatured ? (
            <Badge
              variant="amber"
              size="sm"
              className="bg-pure-white/95 backdrop-blur-xs"
              icon={<Sparkles className="h-3 w-3 text-amber-glow" aria-hidden="true" />}
            >
              Featured
            </Badge>
          ) : (
            shelfLife && (
              <Badge
                variant="cream"
                size="sm"
                className="bg-pure-white/95 backdrop-blur-xs"
              >
                {shelfLife}
              </Badge>
            )
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={productHref}
            className="focus-heritage rounded-sm transition-colors hover:text-amber-glow"
          >
            <h3 className="heading-card line-clamp-1">{product.name}</h3>
          </Link>
        </div>

        {summaryText && (
          <p className="body-default mt-1.5 line-clamp-2 text-xs sm:text-sm text-walnut-brown/75">
            {summaryText}
          </p>
        )}

        {variants.length > 0 && (
          <div className="mt-4">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-walnut-brown/65">
              Select Weight
            </p>
            <WeightVariantSelector
              variants={variants}
              selectedVariant={safeIndex}
              masterAvailable={masterAvailable}
              size="sm"
              disableUnavailable={false}
              ariaLabel="Weight options"
              onSelectVariant={(_, index) => setSelectedIndex(index)}
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-walnut-brown/10 pt-4">
          {activeVariant ? (
            <PriceDisplay
              price={activeVariant.price}
              originalPrice={activeVariant.originalPrice}
              weightLabel={getVariantLabel(activeVariant)}
              size="md"
            />
          ) : (
            <span className="text-xs font-medium text-walnut-brown/60">
              Pricing unavailable
            </span>
          )}

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${stockMeta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${stockMeta.dotClass}`} />
            {stockMeta.label}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-2 pt-1 sm:flex-row">
          <PrimaryButton
            size="sm"
            fullWidth
            disabled={isOutOfStock}
            onClick={() => onAddToCart?.(product, activeVariant)}
            leftIcon={<ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </PrimaryButton>

          <Link
            to={productHref}
            className={`${BUTTON_BASE_CLASSES} ${BUTTON_SIZE_CLASSES.sm} shrink-0 border border-walnut-brown/25 bg-pure-white text-walnut-brown hover:border-walnut-brown hover:bg-warm-cream`}
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
