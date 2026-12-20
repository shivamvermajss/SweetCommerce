import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Badge from '../common/Badge.jsx';

const TONE_ICON_STYLES = {
  sage: 'bg-sage-surface/45 text-walnut-brown',
  amber: 'bg-amber-glow/30 text-walnut-brown',
  urgent: 'bg-orange-red/12 text-orange-red',
  walnut: 'bg-walnut-brown text-amber-glow',
};

/**
 * Reusable KPI summary card for the Admin Dashboard Owner Console.
 * Renders strictly within the 5-Colour Organic Matcha Heritage Palette on #FFFFFF cards.
 */
export function AdminStatCard({
  title,
  value,
  subtitle,
  icon: IconComponent,
  tone = 'sage',
  badgeLabel = null,
  badgeVariant = 'sage',
  to,
  linkLabel = 'Manage',
  className = '',
}) {
  const iconStyle = TONE_ICON_STYLES[tone] || TONE_ICON_STYLES.sage;

  return (
    <article
      className={`surface-card flex flex-col justify-between rounded-2xl border border-walnut-brown/15 bg-pure-white p-5 transition-shadow hover:shadow-sm ${className}`.trim()}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          {IconComponent && (
            <span
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
            >
              <IconComponent className="h-5 w-5" aria-hidden="true" />
            </span>
          )}

          {badgeLabel && (
            <Badge variant={badgeVariant} size="sm">
              {badgeLabel}
            </Badge>
          )}
        </div>

        <p className="mt-4 font-sans text-xs font-semibold uppercase tracking-wide text-walnut-brown/70">
          {title}
        </p>

        <p className="mt-1 font-display text-2xl font-bold tabular-nums text-walnut-brown sm:text-3xl">
          {value}
        </p>

        {subtitle && (
          <p className="mt-1 text-xs leading-relaxed text-walnut-brown/75">
            {subtitle}
          </p>
        )}
      </div>

      {to && (
        <div className="mt-4 border-t border-walnut-brown/10 pt-3">
          <Link
            to={to}
            className="focus-heritage inline-flex items-center gap-1.5 rounded text-xs font-semibold text-sage-green transition-colors hover:text-walnut-brown"
          >
            <span>{linkLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </article>
  );
}

export default AdminStatCard;
