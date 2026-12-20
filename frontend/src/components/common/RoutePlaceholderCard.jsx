import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShieldCheck, Store } from 'lucide-react';
import { ADMIN_ROUTES, CUSTOMER_ROUTES } from '../../routes/routePaths.js';

/**
 * Shared structural placeholder card used across route skeletons in Phase 02.2.
 * Keeps placeholder pages consistent without duplicating layout markup.
 */
export default function RoutePlaceholderCard({
  title,
  routePath,
  phaseTag = 'Phase 02.2 · Route Placeholder',
  description,
  portal = 'customer',
  paramLabel,
  paramValue,
}) {
  const isAdmin = portal === 'admin';
  const Icon = isAdmin ? ShieldCheck : Store;

  return (
    <section className="heritage-container flex min-h-[60vh] items-center justify-center py-10">
      <div className="w-full max-w-xl rounded-2xl border border-walnut-brown/15 bg-pure-white p-7 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sage-surface/55 text-walnut-brown">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-green/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-walnut-brown">
          <span className="h-1.5 w-1.5 rounded-full bg-sage-green" />
          {phaseTag}
        </span>

        <h1 className="mt-4 font-display text-2xl font-bold text-walnut-brown sm:text-3xl">
          {title}
        </h1>

        <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-warm-cream px-3 py-1 font-mono text-xs font-medium text-sage-green">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{routePath}</span>
        </p>

        {paramLabel && (
          <p className="mt-3 text-xs font-medium text-walnut-brown/85">
            {paramLabel}:{' '}
            <span className="rounded bg-warm-cream px-2 py-0.5 font-mono text-walnut-brown">
              {paramValue || '(none)'}
            </span>
          </p>
        )}

        <p className="mt-4 text-sm leading-relaxed text-walnut-brown/80">
          {description}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={isAdmin ? ADMIN_ROUTES.DASHBOARD : CUSTOMER_ROUTES.HOME}
            className="inline-flex items-center gap-1.5 rounded-lg bg-walnut-brown px-4 py-2 text-xs font-semibold text-pure-white transition-colors hover:bg-forest-moss-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAdmin ? 'Back to Admin Dashboard' : 'Back to Storefront Home'}</span>
          </Link>

          {isAdmin ? (
            <Link
              to={CUSTOMER_ROUTES.HOME}
              className="inline-flex items-center rounded-lg border border-walnut-brown/20 bg-warm-cream px-4 py-2 text-xs font-semibold text-walnut-brown transition-colors hover:border-sage-green hover:text-sage-green"
            >
              Visit Customer Store
            </Link>
          ) : (
            <Link
              to={CUSTOMER_ROUTES.SHOP}
              className="inline-flex items-center rounded-lg border border-walnut-brown/20 bg-warm-cream px-4 py-2 text-xs font-semibold text-walnut-brown transition-colors hover:border-sage-green hover:text-sage-green"
            >
              Browse Shop Route
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
