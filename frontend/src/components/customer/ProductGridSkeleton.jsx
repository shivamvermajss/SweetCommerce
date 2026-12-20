/**
 * Reusable Modern Indian Heritage loading skeleton grid matching ProductCard dimensions
 * to prevent cumulative layout shift while catalog products load asynchronously.
 */
export function ProductGridSkeleton({
  count = 6,
  columnsClass = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  className = '',
}) {
  const itemCount = Math.max(1, Math.min(12, Number(count) || 6));

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading sweets catalogue"
      className={`grid gap-6 ${columnsClass} ${className}`.trim()}
    >
      <span className="sr-only">Loading sweets catalogue...</span>

      {Array.from({ length: itemCount }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="surface-card flex h-full flex-col overflow-hidden"
        >
          {/* Aspect 4:3 Image Placeholder */}
          <div className="relative aspect-[4/3] w-full animate-pulse bg-warm-cream">
            <div className="absolute left-3 top-3 h-5 w-20 rounded-full bg-pure-white/80" />
            <div className="absolute right-3 top-3 h-5 w-16 rounded-full bg-pure-white/80" />
          </div>

          {/* Content Placeholders */}
          <div className="flex flex-1 flex-col p-5">
            <div className="h-5 w-3/4 animate-pulse rounded-lg bg-warm-cream" />
            <div className="mt-2.5 h-3.5 w-full animate-pulse rounded-md bg-warm-cream/85" />
            <div className="mt-1.5 h-3.5 w-5/6 animate-pulse rounded-md bg-warm-cream/70" />

            {/* Weight Pills Placeholder */}
            <div className="mt-4">
              <div className="h-3 w-20 animate-pulse rounded bg-warm-cream/80" />
              <div className="mt-2 flex gap-1.5">
                <span className="h-7 w-14 animate-pulse rounded-lg bg-warm-cream" />
                <span className="h-7 w-14 animate-pulse rounded-lg bg-warm-cream" />
                <span className="h-7 w-12 animate-pulse rounded-lg bg-warm-cream" />
              </div>
            </div>

            {/* Price & Stock Row */}
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-walnut-brown/10 pt-4">
              <div className="h-6 w-20 animate-pulse rounded-lg bg-warm-cream" />
              <div className="h-5 w-16 animate-pulse rounded-full bg-sage-green-tint" />
            </div>

            {/* Action Buttons Row */}
            <div className="mt-4 flex flex-col gap-2 pt-1 sm:flex-row">
              <div className="h-9 flex-1 animate-pulse rounded-xl bg-sage-surface/55" />
              <div className="h-9 w-full animate-pulse rounded-xl bg-warm-cream sm:w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProductGridSkeleton;
