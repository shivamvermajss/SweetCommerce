import { Link } from 'react-router-dom';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { BRAND_NAME, PRIMARY_TAGLINE } from '../../utils/brandConfig.js';

const SIZE_STYLES = {
  sm: {
    emblem: 'h-9 w-9',
    title: 'text-base sm:text-lg',
    tagline: 'text-[10px]',
    gap: 'gap-2.5',
  },
  md: {
    emblem: 'h-10 w-10',
    title: 'text-lg sm:text-xl',
    tagline: 'text-[11px]',
    gap: 'gap-3',
  },
  lg: {
    emblem: 'h-14 w-14',
    title: 'text-2xl sm:text-3xl',
    tagline: 'text-xs sm:text-sm',
    gap: 'gap-3.5',
  },
};

function BrandCrestSvg({ className, variant }) {
  const isLight = variant === 'light';
  const badgeFill = isLight ? '#F0E7D6' : '#F0E7D6';
  const ringStroke = isLight ? '#D5851F' : '#5A3E2B';
  const motifPrimary = '#D5851F';
  const motifSecondary = '#5A3E2B';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer heritage medallion */}
      <circle
        cx="32"
        cy="32"
        r="29"
        fill={badgeFill}
        stroke={ringStroke}
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        stroke={motifPrimary}
        strokeWidth="1.25"
        strokeDasharray="2.5 2.5"
      />

      {/* Lotus / Kalash inspired crown petals */}
      <path
        d="M32 13C35.2 18.2 37.2 21.8 37.2 25.2C37.2 28.1 34.9 30.2 32 30.2C29.1 30.2 26.8 28.1 26.8 25.2C26.8 21.8 28.8 18.2 32 13Z"
        fill={motifPrimary}
      />
      <path
        d="M20.5 20.5C24.5 22 27.6 24.4 28.6 27.2C29.2 29 28.2 31 26.2 31.4C23.5 31.9 21 29.8 20.2 26.4C19.8 24.4 19.9 22.3 20.5 20.5Z"
        fill={motifSecondary}
        fillOpacity="0.88"
      />
      <path
        d="M43.5 20.5C39.5 22 36.4 24.4 35.4 27.2C34.8 29 35.8 31 37.8 31.4C40.5 31.9 43 29.8 43.8 26.4C44.2 24.4 44.1 22.3 43.5 20.5Z"
        fill={motifSecondary}
        fillOpacity="0.88"
      />

      {/* Mithai diamond centerpiece */}
      <path
        d="M32 31.5L42.5 41.2L32 50.8L21.5 41.2L32 31.5Z"
        fill={motifSecondary}
      />
      <path
        d="M32 34.8L38.8 41.2L32 47.5L25.2 41.2L32 34.8Z"
        fill={motifPrimary}
      />
      <circle cx="32" cy="41.2" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Custom Modern Indian Heritage logo + typographic lockup for Ramesh Sweet Shop.
 */
export default function BrandLogo({
  size = 'md',
  variant = 'dark',
  showTagline = true,
  to = CUSTOMER_ROUTES.HOME,
  className = '',
}) {
  const sizeConfig = SIZE_STYLES[size] || SIZE_STYLES.md;
  const isLight = variant === 'light';

  const titleColorClass = isLight ? 'text-pure-white' : 'text-walnut-brown';
  const taglineColorClass = isLight ? 'text-warm-cream/85' : 'text-amber-glow';

  const content = (
    <span className={`inline-flex items-center ${sizeConfig.gap} ${className}`}>
      <BrandCrestSvg
        className={`${sizeConfig.emblem} shrink-0`}
        variant={variant}
      />
      <span className="flex flex-col leading-tight text-left">
        <span
          className={`font-display font-bold tracking-tight ${sizeConfig.title} ${titleColorClass}`}
        >
          {BRAND_NAME}
        </span>
        {showTagline && (
          <span
            className={`font-sans font-medium tracking-wide ${sizeConfig.tagline} ${taglineColorClass}`}
          >
            {PRIMARY_TAGLINE}
          </span>
        )}
      </span>
    </span>
  );

  if (!to) {
    return content;
  }

  return (
    <Link
      to={to}
      className="focus-heritage inline-flex items-center rounded-lg transition-opacity hover:opacity-90"
      aria-label={`${BRAND_NAME} — ${PRIMARY_TAGLINE}`}
    >
      {content}
    </Link>
  );
}
