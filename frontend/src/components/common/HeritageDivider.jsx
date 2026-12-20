/**
 * Subtle Modern Indian Heritage ornamental divider for section headers and cards.
 */
export default function HeritageDivider({
  align = 'center',
  variant = 'dark',
  className = '',
}) {
  const isLeft = align === 'left';
  const isLight = variant === 'light';

  const lineColor = isLight ? 'bg-warm-cream/30' : 'bg-walnut-brown/20';
  const diamondFill = '#E8B87A';
  const ringStroke = isLight ? '#F4F1E8' : '#2F3B24';

  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-3 ${isLeft ? 'justify-start' : 'justify-center'} ${className}`}
    >
      {!isLeft && <span className={`h-px w-12 sm:w-16 ${lineColor}`} />}

      <svg
        viewBox="0 0 36 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-9 shrink-0"
      >
        <circle cx="5" cy="8" r="1.5" fill={diamondFill} />
        <path
          d="M18 1.8L24.2 8L18 14.2L11.8 8L18 1.8Z"
          fill={diamondFill}
          stroke={ringStroke}
          strokeWidth="1.2"
        />
        <circle cx="18" cy="8" r="1.6" fill="#2F3B24" />
        <circle cx="31" cy="8" r="1.5" fill={diamondFill} />
      </svg>

      <span className={`h-px w-12 sm:w-16 ${lineColor}`} />
    </div>
  );
}
