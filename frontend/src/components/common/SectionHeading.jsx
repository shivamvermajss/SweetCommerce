import HeritageDivider from './HeritageDivider.jsx';

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  showDivider = true,
  className = '',
}) {
  const isLeft = align === 'left';

  return (
    <header
      className={`${isLeft ? 'text-left' : 'text-center'} ${className}`.trim()}
    >
      {eyebrow && (
        <p className="eyebrow-label text-amber-glow">{eyebrow}</p>
      )}

      {title && <h2 className="heading-section mt-1.5">{title}</h2>}

      {showDivider && (
        <HeritageDivider align={align} className="mt-3" />
      )}

      {subtitle && (
        <p
          className={`body-lead mt-3 max-w-2xl ${isLeft ? '' : 'mx-auto'}`.trim()}
        >
          {subtitle}
        </p>
      )}
    </header>
  );
}

export default SectionHeading;
