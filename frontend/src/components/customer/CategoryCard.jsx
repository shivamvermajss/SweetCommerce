import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { getCategoryPath } from '../../routes/routePaths.js';
import { INTERACTION_TRANSITIONS, SHADOW_ELEVATIONS } from '../../utils/designSystem.js';
import { Badge } from '../common/Badge.jsx';

export function CategoryCard({ category = {}, className = '' }) {
  const [imgError, setImgError] = useState(false);

  const categoryHref = getCategoryPath(category.slug);
  const imageUrl =
    typeof category.image === 'string'
      ? category.image
      : category.image?.url || '';
  const hasCount =
    category.productCount !== undefined && category.productCount !== null;

  return (
    <Link
      to={categoryHref}
      className={`surface-card focus-heritage group flex h-full flex-col overflow-hidden ${INTERACTION_TRANSITIONS.card} hover:-translate-y-0.5 hover:border-sage-green/60 ${SHADOW_ELEVATIONS.cardHover} ${className}`.trim()}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-warm-cream">
        {imageUrl && !imgError ? (
          <img
            src={imageUrl}
            alt={category.name || 'Sweet category'}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover ${INTERACTION_TRANSITIONS.media}`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-warm-cream px-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pure-white text-sage-green shadow-xs">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="font-sans text-[11px] font-medium text-walnut-brown/65">
              Category photo pending
            </span>
          </div>
        )}

        {hasCount && (
          <div className="absolute right-3 top-3">
            <Badge
              variant="cream"
              size="sm"
              className="bg-pure-white/95 backdrop-blur-xs"
            >
              {category.productCount}{' '}
              {Number(category.productCount) === 1 ? 'item' : 'items'}
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="heading-card transition-colors group-hover:text-sage-green">
            {category.name}
          </h3>
          {category.description && (
            <p className="body-default mt-1.5 line-clamp-2 text-xs sm:text-sm text-walnut-brown/75">
              {category.description}
            </p>
          )}
        </div>

        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sage-green transition-colors group-hover:text-walnut-brown">
          <span>View Products</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

export default CategoryCard;
