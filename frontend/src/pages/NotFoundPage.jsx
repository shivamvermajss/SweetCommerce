import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShoppingBag } from 'lucide-react';
import { CUSTOMER_ROUTES } from '../routes/routePaths.js';

export default function NotFoundPage() {
  return (
    <section className="heritage-container flex min-h-[65vh] items-center justify-center py-12">
      <div className="w-full max-w-lg rounded-2xl border border-walnut-brown/15 bg-pure-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-surface/55 text-walnut-brown">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>

        <span className="inline-flex items-center rounded-full bg-warm-cream px-3 py-1 text-xs font-semibold uppercase tracking-widest text-sage-green">
          404 · Page Not Found
        </span>

        <h1 className="mt-4 font-display text-3xl font-bold text-walnut-brown sm:text-4xl">
          Sweet Trail Not Found
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-walnut-brown/80">
          The page you are looking for does not exist or may have moved. Explore our storefront
          or return to the Ramesh Sweet Shop home page.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={CUSTOMER_ROUTES.HOME}
            className="inline-flex items-center gap-2 rounded-lg bg-walnut-brown px-5 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-forest-moss-hover"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <Link
            to={CUSTOMER_ROUTES.SHOP}
            className="inline-flex items-center gap-2 rounded-lg border border-walnut-brown/20 bg-warm-cream px-5 py-2.5 text-sm font-semibold text-walnut-brown transition-colors hover:border-sage-green hover:text-sage-green"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Visit Shop</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
