import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { CUSTOMER_ROUTES } from '../routes/routePaths.js';

export default function ErrorPage({ error, resetError }) {
  const handleTryAgain = () => {
    if (typeof resetError === 'function') {
      resetError();
      return;
    }
    window.location.reload();
  };

  const handleReturnHome = () => {
    if (typeof resetError === 'function') {
      resetError();
    }
    window.location.assign(CUSTOMER_ROUTES.HOME);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-warm-cream px-4 py-12 text-walnut-brown font-sans">
      <section className="w-full max-w-lg rounded-2xl border border-walnut-brown/15 bg-pure-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-red/10 text-orange-red">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>

        <span className="inline-flex items-center rounded-full bg-warm-cream px-3 py-1 text-xs font-semibold uppercase tracking-widest text-orange-red">
          Unexpected Error
        </span>

        <h1 className="mt-4 font-display text-3xl font-bold text-walnut-brown">
          Something Went Wrong
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-walnut-brown/80">
          We ran into an unexpected display issue while loading this page. You can try again or
          return to the Ramesh Sweet Shop storefront.
        </p>

        {error?.message && (
          <p className="mt-4 rounded-lg border border-walnut-brown/10 bg-warm-cream/70 px-3 py-2 font-mono text-xs text-walnut-brown/85">
            {error.message}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleTryAgain}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-walnut-brown px-5 py-2.5 text-sm font-semibold text-pure-white transition-colors hover:bg-forest-moss-hover"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>

          <button
            type="button"
            onClick={handleReturnHome}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-walnut-brown/20 bg-warm-cream px-5 py-2.5 text-sm font-semibold text-walnut-brown transition-colors hover:border-sage-green hover:text-sage-green"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Return Home</span>
          </button>
        </div>
      </section>
    </main>
  );
}
