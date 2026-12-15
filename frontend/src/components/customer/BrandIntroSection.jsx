import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Leaf,
  MapPin,
  Sparkles,
  Store,
} from 'lucide-react';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import {
  BRAND_NAME,
  LOCATION_SUMMARY,
  PRIMARY_TAGLINE,
} from '../../utils/brandConfig.js';
import BrandLogo from '../common/BrandLogo.jsx';
import Container from '../common/Container.jsx';
import SecondaryButton from '../common/SecondaryButton.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const IDENTITY_PILLARS = [
  {
    key: 'fresh-batch',
    title: 'Fresh Batch Preparation',
    description:
      'Sweets and namkeen prepared in fresh batches with care for taste, texture, and everyday celebration quality.',
    icon: Sparkles,
    accentClasses: 'border-amber-glow/30 bg-amber-glow/12 text-amber-glow',
  },
  {
    key: 'pure-veg',
    title: 'Pure Vegetarian Kitchen',
    description:
      'A 100% pure vegetarian mithai kitchen rooted in traditional Indian culinary practices and trusted ingredients.',
    icon: Leaf,
    accentClasses: 'border-sage-green/40 bg-sage-green-tint text-sage-green',
  },
  {
    key: 'chunar-trust',
    title: 'Chunar Local Trust',
    description:
      'Serving families in Chunar from our shop near Chunar Tehsil / Kachari—at the counter, for Store Pickup, and via Home Delivery.',
    icon: MapPin,
    accentClasses: 'border-walnut-brown/20 bg-warm-cream text-walnut-brown',
  },
];

/**
 * Editorial Brand Introduction section for the Ramesh Sweet Shop Homepage (Sub-phase 05.2).
 * Presents authentic Chunar storefront identity without fabricated founding years or claims.
 */
export function BrandIntroSection({ className = '' }) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const initialMotion = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 18 };

  return (
    <section
      aria-label="About Ramesh Sweet Shop"
      className={`border-b border-walnut-brown/10 bg-pure-white py-14 sm:py-20 ${className}`.trim()}
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Heritage Heading, Story Narrative & About CTA */}
          <motion.div
            initial={initialMotion}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.55,
              ease: 'easeOut',
            }}
            className="lg:col-span-6"
          >
            <SectionHeading
              eyebrow="Traditional Indian Sweet Shop • Chunar, Mirzapur"
              title="A SWEET TRADITION, A TASTE OF TOGETHERNESS."
              align="left"
            />

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-walnut-brown/85 sm:text-base">
              <p>
                Located {LOCATION_SUMMARY.replace(/^Near\b/, 'near')},{' '}
                <strong className="font-semibold text-walnut-brown">
                  {BRAND_NAME}
                </strong>{' '}
                brings together traditional Indian mithai, dependable freshness,
                and warm hospitality for everyday cravings, pujas, and family
                celebrations.
              </p>
              <p>
                Whether you prefer visiting our physical sweet counter in
                Chunar for zero-fee Store Pickup or ordering online for
                convenient Home Delivery across serviceable Chunar areas, every
                box is packed with care to carry{' '}
                <span className="font-medium text-walnut-brown">
                  {PRIMARY_TAGLINE}
                </span>
              </p>
            </div>

            {/* Storefront Identity Summary Strip */}
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-sage-green/35 bg-sage-green-tint/70 px-4 py-3 text-xs font-medium text-walnut-brown sm:text-sm">
              <Store
                className="h-4 w-4 shrink-0 text-sage-green"
                aria-hidden="true"
              />
              <span>
                Physical Sweet Shop • Online Ordering • Home Delivery &amp;
                Store Pickup
              </span>
            </div>

            <div className="mt-7">
              <SecondaryButton
                variant="outline"
                size="lg"
                onClick={() => navigate(CUSTOMER_ROUTES.ABOUT)}
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Learn More About Us
              </SecondaryButton>
            </div>
          </motion.div>

          {/* Right Column: Heritage Atmosphere Frame & 3 Identity Pillar Cards */}
          <motion.div
            initial={initialMotion}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.55,
              delay: prefersReducedMotion ? 0 : 0.08,
              ease: 'easeOut',
            }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl border border-walnut-brown/12 bg-gradient-to-br from-warm-cream via-warm-cream/85 to-sage-green-tint/60 p-5 shadow-[0_10px_32px_-12px_rgba(90,62,43,0.14)] sm:p-7">
              {/* Top Brand Plaque */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-walnut-brown/12 pb-4">
                <BrandLogo
                  size="sm"
                  variant="dark"
                  showTagline
                  to={CUSTOMER_ROUTES.ABOUT}
                />
                <span className="badge-fresh text-[11px]">
                  Chunar • Mirzapur
                </span>
              </div>

              {/* 3 Identity Pillars inside Clean White Cards */}
              <div className="space-y-3.5">
                {IDENTITY_PILLARS.map((pillar) => {
                  const IconComponent = pillar.icon;
                  return (
                    <article
                      key={pillar.key}
                      className="flex items-start gap-4 rounded-2xl border border-walnut-brown/12 bg-pure-white p-4 shadow-[0_4px_18px_-6px_rgba(90,62,43,0.08)] transition-transform duration-200 hover:-translate-y-0.5 sm:p-5"
                    >
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${pillar.accentClasses}`}
                      >
                        <IconComponent className="h-5 w-5" aria-hidden="true" />
                      </span>

                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold text-walnut-brown sm:text-lg">
                          {pillar.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-walnut-brown/80">
                          {pillar.description}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

export default BrandIntroSection;
