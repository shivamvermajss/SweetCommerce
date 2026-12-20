import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  Leaf,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { LOCATION_SUMMARY } from '../../utils/brandConfig.js';
import Container from '../common/Container.jsx';
import HeritageDivider from '../common/HeritageDivider.jsx';
import PrimaryButton from '../common/PrimaryButton.jsx';
import SecondaryButton from '../common/SecondaryButton.jsx';

const TRUST_HIGHLIGHTS = [
  {
    key: 'veg',
    label: '100% Pure Vegetarian',
    icon: Leaf,
    iconBg: 'bg-sage-green/18 text-sage-green',
  },
  {
    key: 'fresh',
    label: 'Freshly Prepared Sweets',
    icon: Sparkles,
    iconBg: 'bg-amber-glow/25 text-walnut-brown',
  },
  {
    key: 'fulfillment',
    label: 'Home Delivery & Store Pickup',
    icon: Truck,
    iconBg: 'bg-walnut-brown/10 text-walnut-brown',
  },
];

function HeritageMithaiArtwork() {
  return (
    <svg
      viewBox="0 0 320 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full max-w-[260px] sm:max-w-[290px]"
      aria-hidden="true"
    >
      {/* Subtle Mandala / Geometric Aureole */}
      <circle
        cx="160"
        cy="144"
        r="116"
        stroke="#6B8F47"
        strokeOpacity="0.28"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />
      <circle
        cx="160"
        cy="144"
        r="94"
        fill="#FFFFFF"
        fillOpacity="0.88"
        stroke="#2F3B24"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      <circle
        cx="160"
        cy="144"
        r="82"
        stroke="#E8B87A"
        strokeOpacity="0.7"
        strokeWidth="1.25"
      />

      {/* Ornamental Crown Motif */}
      <path
        d="M160 40C165.5 49 169 55 169 61C169 66 165 70 160 70C155 70 151 66 151 61C151 55 154.5 49 160 40Z"
        fill="#E8B87A"
        stroke="#2F3B24"
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />
      <path
        d="M138 52C145 54.5 150.5 58.8 152.2 63.5C153.2 66.5 151.5 69.8 148 70.4C143.4 71.2 139 67.8 137.8 62C137.1 58.6 137.2 55.1 138 52Z"
        fill="#2F3B24"
        fillOpacity="0.85"
      />
      <path
        d="M182 52C175 54.5 169.5 58.8 167.8 63.5C166.8 66.5 168.5 69.8 172 70.4C176.6 71.2 181 67.8 182.2 62C182.9 58.6 182.8 55.1 182 52Z"
        fill="#2F3B24"
        fillOpacity="0.85"
      />

      {/* Heritage Thali / Platter Base */}
      <ellipse
        cx="160"
        cy="188"
        rx="74"
        ry="18"
        fill="#F4F1E8"
        stroke="#2F3B24"
        strokeWidth="2"
      />
      <ellipse
        cx="160"
        cy="185"
        rx="62"
        ry="12"
        stroke="#6B8F47"
        strokeWidth="1.25"
        strokeDasharray="3 3"
      />

      {/* Traditional Mithai Trio (Ladoo Spheres & Diamond Barfi) */}
      {/* Left Ladoo */}
      <circle cx="122" cy="158" r="22" fill="#E8B87A" stroke="#2F3B24" strokeOpacity="0.3" strokeWidth="1.2" />
      <circle cx="117" cy="151" r="6" fill="#FFFFFF" fillOpacity="0.4" />
      <circle cx="127" cy="162" r="2.2" fill="#2F3B24" fillOpacity="0.45" />
      <circle cx="114" cy="164" r="1.8" fill="#2F3B24" fillOpacity="0.45" />

      {/* Right Ladoo */}
      <circle cx="198" cy="158" r="22" fill="#E8B87A" stroke="#2F3B24" strokeOpacity="0.3" strokeWidth="1.2" />
      <circle cx="193" cy="151" r="6" fill="#FFFFFF" fillOpacity="0.4" />
      <circle cx="203" cy="163" r="2.2" fill="#2F3B24" fillOpacity="0.45" />
      <circle cx="190" cy="161" r="1.8" fill="#2F3B24" fillOpacity="0.45" />

      {/* Center Diamond Katli / Barfi Pyramid */}
      <path
        d="M160 112L188 144L160 176L132 144L160 112Z"
        fill="#FFFFFF"
        stroke="#2F3B24"
        strokeWidth="2.2"
      />
      <path
        d="M160 123L178 144L160 165L142 144L160 123Z"
        fill="#F4F1E8"
        stroke="#E8B87A"
        strokeWidth="1.5"
      />
      {/* Pistachio / Matcha Leaf Garnish Accent */}
      <path
        d="M156 144L160 138L164 144L160 150L156 144Z"
        fill="#6B8F47"
      />

      {/* Corner Accent Dots */}
      <circle cx="64" cy="96" r="3" fill="#6B8F47" fillOpacity="0.75" />
      <circle cx="256" cy="96" r="3" fill="#6B8F47" fillOpacity="0.75" />
      <circle cx="52" cy="196" r="2.5" fill="#E8B87A" fillOpacity="0.85" />
      <circle cx="268" cy="196" r="2.5" fill="#E8B87A" fillOpacity="0.85" />
    </svg>
  );
}

/**
 * Primary Modern Indian Heritage hero section for Ramesh Sweet Shop.
 * Supports optional owner-confirmed heroImageUrl and tagline overrides without layout changes.
 */
export function HeroSection({
  heroImageUrl = '',
  tagline = 'HAR KHUSHI MEIN MITHAAS!',
}) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const hasHeroImage =
    typeof heroImageUrl === 'string' && heroImageUrl.trim().length > 0;

  const leftInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 18 };
  const rightInitial = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 18 };

  return (
    <section
      aria-labelledby="hero-headline"
      className="relative overflow-hidden border-b border-walnut-brown/10 bg-gradient-to-b from-warm-cream via-warm-cream to-pure-white/75 py-12 sm:py-16 lg:py-24"
    >
      {/* Subtle Organic Heritage Background Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-amber-glow/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-sage-surface/45 blur-3xl"
      />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Heritage Typography, Tagline & Dual CTAs */}
          <motion.div
            initial={leftInitial}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: 'easeOut' }}
            className="lg:col-span-7"
          >
            <span className="eyebrow-label inline-flex items-center gap-2 rounded-full border border-walnut-brown/15 bg-pure-white/90 px-4 py-1.5 text-walnut-brown shadow-2xs">
              <span
                className="h-2 w-2 rounded-full bg-sage-green"
                aria-hidden="true"
              />
              <span>Ramesh Sweet Shop &bull; Chunar, Mirzapur</span>
            </span>

            <h1 id="hero-headline" className="heading-hero mt-5">
              {tagline}
            </h1>

            <HeritageDivider align="left" className="my-5" />

            <p className="body-lead max-w-2xl">
              Discover the taste of traditional Indian sweets, made to make every
              celebration special.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
              <PrimaryButton
                size="lg"
                variant="amber"
                onClick={() => navigate(CUSTOMER_ROUTES.SHOP)}
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Explore Our Sweets
              </PrimaryButton>

              <SecondaryButton
                size="lg"
                variant="outline"
                onClick={() => navigate(CUSTOMER_ROUTES.SHOP)}
                leftIcon={<ShoppingBag className="h-4 w-4" aria-hidden="true" />}
              >
                Order Now
              </SecondaryButton>
            </div>

            {/* Concise Trust Highlights */}
            <ul className="mt-9 grid grid-cols-1 gap-3.5 border-t border-walnut-brown/12 pt-7 sm:grid-cols-3">
              {TRUST_HIGHLIGHTS.map((item) => {
                const IconComponent = item.icon;
                return (
                  <li
                    key={item.key}
                    className="flex items-center gap-2.5 text-sm font-medium text-walnut-brown"
                  >
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                    >
                      <IconComponent className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="leading-snug">{item.label}</span>
                  </li>
                );
              })}
            </ul>
          </motion.div>

          {/* Right Column: Arched Heritage Mithai Visual Showcase */}
          <motion.div
            initial={rightInitial}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.6,
              delay: prefersReducedMotion ? 0 : 0.1,
              ease: 'easeOut',
            }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-walnut-brown/14 bg-sage-surface p-4 shadow-[0_12px_36px_-10px_rgba(47,59,36,0.14)] sm:p-6 lg:max-w-none">
              {/* Layered Geometric Organic Accents (#E8B87A Honey & #6B8F47 Moss) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-amber-glow/35 blur-xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-sage-green/25 blur-xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-4 h-16 w-16 rounded-2xl border border-walnut-brown/12 bg-amber-glow/20"
              />

              {/* Top Corner Purity Pill */}
              <div className="relative z-10 mb-3 flex items-center justify-between gap-2 px-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-walnut-brown/15 bg-pure-white/95 px-3 py-1 text-[11px] font-semibold text-walnut-brown shadow-2xs">
                  <Leaf className="h-3.5 w-3.5 text-sage-green" aria-hidden="true" />
                  <span>100% Pure Veg</span>
                </span>
                <span className="rounded-full bg-pure-white/80 px-2.5 py-0.5 text-xs font-semibold text-walnut-brown">
                  Chunar Storefront
                </span>
              </div>

              {/* Arched Showcase Container */}
              <div className="relative z-10 flex aspect-[4/4.2] w-full flex-col items-center justify-center overflow-hidden rounded-t-[130px] rounded-b-2xl border border-walnut-brown/15 bg-gradient-to-b from-warm-cream via-warm-cream/85 to-pure-white p-6 shadow-xs">
                {hasHeroImage ? (
                  <img
                    src={heroImageUrl}
                    alt="Traditional Indian sweets crafted at Ramesh Sweet Shop"
                    loading="eager"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <div className="flex flex-1 items-center justify-center">
                      <HeritageMithaiArtwork />
                    </div>

                    <div className="mt-2 w-full rounded-xl border border-walnut-brown/14 bg-pure-white/95 px-4 py-3 text-center shadow-xs">
                      <p className="font-display text-sm font-semibold text-walnut-brown">
                        Traditional Indian Mithai &amp; Namkeen
                      </p>
                      <p className="mt-1 inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-walnut-brown/75">
                        <Camera
                          className="h-3.5 w-3.5 shrink-0 text-sage-green"
                          aria-hidden="true"
                        />
                        <span>
                          Authentic Mithai Showcase — Owner Photography Pending
                        </span>
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Subtle Location Footnote */}
              <p className="relative z-10 mt-3 text-center text-xs font-medium text-walnut-brown/85">
                {LOCATION_SUMMARY}
              </p>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

export default HeroSection;
