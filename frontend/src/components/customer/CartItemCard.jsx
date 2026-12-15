import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Store, Trash2 } from 'lucide-react';
import { getProductPath } from '../../routes/routePaths.js';
import { calculateLineSubtotal } from '../../utils/productPricing.js';
import { formatINR } from '../../utils/uiHelpers.js';
import Badge from '../common/Badge.jsx';
import { PriceDisplay } from '../common/PriceDisplay.jsx';
import { QuantitySelector } from '../common/QuantitySelector.jsx';

/**
 * Individual cart line-item row displaying product thumbnail/fallback, title link,
 * selected weight badge, unit PriceDisplay, QuantitySelector, computed line subtotal,
 * and accessible item removal button.
 */
export function CartItemCard({
  item = {},
  onUpdateQuantity,
  onRemove,
  className = '',
}) {
  const [imgError, setImgError] = useState(false);

  const itemName = item.name || item.product?.name || 'Sweet Item';
  const itemSlug = item.slug || item.product?.slug || '';
  const weightLabel = item.weightLabel || item.variant?.weightLabel || '';
  const unitPrice = Number(item.unitPrice ?? item.variant?.price ?? 0);
  const originalPrice = item.originalPrice ?? item.variant?.originalPrice;
  const quantity = Math.max(1, Number(item.quantity) || 1);
  const maxStock = Number(item.maxStock ?? item.variant?.stock ?? 20);
  const safeMax = Number.isFinite(maxStock) && maxStock > 0 ? Math.min(maxStock, 20) : 20;

  const rawImage =
    item.image ||
    (Array.isArray(item.product?.images) ? item.product.images[0] : null);
  const imageUrl =
    typeof rawImage === 'string' ? rawImage : rawImage?.url || '';

  const productHref = getProductPath(itemSlug);
  const lineSubtotal = calculateLineSubtotal(unitPrice, quantity);

  const thumbnailContent =
    imageUrl && !imgError ? (
      <img
        src={imageUrl}
        alt={itemName}
        loading="lazy"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
      />
    ) : (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-warm-cream px-2 text-center">
        <Store className="h-6 w-6 text-amber-glow" aria-hidden="true" />
        <span className="text-[10px] font-medium text-walnut-brown/65">
          Photo pending
        </span>
      </div>
    );

  return (
    <article
      className={`surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${className}`.trim()}
    >
      {/* Left + Middle: Thumbnail, Title, Weight Badge, Unit Price & Stepper */}
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <Link
          to={productHref}
          className="focus-heritage group aspect-square h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-walnut-brown/12 bg-warm-cream sm:h-24 sm:w-24"
          aria-label={`View ${itemName}`}
        >
          {thumbnailContent}
        </Link>

        <div className="min-w-0 flex-1">
          <Link
            to={productHref}
            className="focus-heritage inline-block max-w-full rounded-sm transition-colors hover:text-amber-glow"
          >
            <h3 className="heading-card truncate text-base sm:text-lg">
              {itemName}
            </h3>
          </Link>

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {weightLabel && (
              <Badge variant="cream" size="sm">
                {weightLabel}
              </Badge>
            )}
            <PriceDisplay
              price={unitPrice}
              originalPrice={originalPrice}
              size="sm"
            />
            <span className="text-[11px] text-walnut-brown/65">per pack</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <QuantitySelector
              value={quantity}
              min={1}
              max={safeMax}
              size="sm"
              onChange={(nextQuantity) => onUpdateQuantity?.(item, nextQuantity)}
            />
          </div>
        </div>
      </div>

      {/* Right: Line Subtotal & Remove Action */}
      <div className="flex items-center justify-between gap-4 border-t border-walnut-brown/10 pt-3 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:pt-0">
        <div className="text-left sm:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-walnut-brown/60">
            Line Total
          </p>
          <p className="price-tabular text-base font-bold text-walnut-brown sm:text-lg">
            {formatINR(lineSubtotal)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove?.(item)}
          aria-label={`Remove ${itemName}${weightLabel ? ` (${weightLabel})` : ''}`}
          className="focus-heritage inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-walnut-brown/15 bg-pure-white px-3 py-1.5 text-xs font-semibold text-walnut-brown/75 transition-colors hover:border-orange-red/30 hover:bg-orange-red/8 hover:text-orange-red"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Remove</span>
        </button>
      </div>
    </article>
  );
}

export default CartItemCard;
