import { Loader2 } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-7 w-7',
  lg: 'h-10 w-10',
};

const TONE_CLASSES = {
  sage: 'text-sage-green',
  amber: 'text-amber-glow',
  walnut: 'text-walnut-brown',
  white: 'text-pure-white',
};

/**
 * Reusable Modern Indian Heritage loading spinner.
 * Supports inline, labeled, and full-screen loading states.
 */
export function LoadingSpinner({
  size = 'md',
  label = 'Loading...',
  showLabel = false,
  fullScreen = false,
  tone = 'sage',
  className = '',
}) {
  const iconSize = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const iconTone = TONE_CLASSES[tone] || TONE_CLASSES.sage;

  const spinnerContent = (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex flex-col items-center justify-center gap-2 text-walnut-brown ${className}`}
    >
      <Loader2
        className={`${iconSize} animate-spin ${iconTone}`}
        aria-hidden="true"
      />
      {showLabel ? (
        <span className="text-xs font-medium text-walnut-brown/80">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center bg-warm-cream px-4 py-12">
        {spinnerContent}
      </div>
    );
  }

  return spinnerContent;
}

export default LoadingSpinner;
