const BADGE_VARIANTS = {
  sage: 'border border-sage-green/40 bg-sage-green-tint text-walnut-brown',
  amber: 'border border-amber-glow/40 bg-amber-glow/15 text-walnut-brown',
  urgent: 'border border-orange-red bg-orange-red text-pure-white',
  walnut: 'border border-walnut-brown bg-walnut-brown text-warm-cream',
  cream: 'border border-walnut-brown/20 bg-warm-cream text-walnut-brown',
};

const BADGE_SIZES = {
  sm: 'px-2.5 py-0.5 text-[11px]',
  md: 'px-3 py-1 text-xs',
};

export function Badge({
  children,
  variant = 'sage',
  size = 'md',
  icon,
  className = '',
}) {
  const variantClass = BADGE_VARIANTS[variant] || BADGE_VARIANTS.sage;
  const sizeClass = BADGE_SIZES[size] || BADGE_SIZES.md;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-sans font-semibold ${variantClass} ${sizeClass} ${className}`.trim()}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
