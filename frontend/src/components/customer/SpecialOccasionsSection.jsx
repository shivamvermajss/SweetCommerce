import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Gift,
  Heart,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import {
  CUSTOMER_ROUTES,
  getCategoryPath,
} from '../../routes/routePaths.js';
import Container from '../common/Container.jsx';
import SecondaryButton from '../common/SecondaryButton.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const OCCASION_COLLECTIONS = [
  {
    key: 'wedding',
    tag: 'Shagun & Ceremonial',
    title: 'Wedding',
    description:
      'Auspicious wedding boxes, shagun mithai hampers, and ceremonial sweet assortments.',
    to: getCategoryPath('gift-boxes'),
    icon: Heart,
    topBarClass: 'bg-amber-glow',
    iconClasses: 'border-amber-glow/55 bg-amber-glow/25 text-walnut-brown',
  },
  {
    key: 'festivals',
    tag: 'Seasonal & Puja',
    title: 'Festivals',
    description:
      'Traditional festive sweets for Diwali, Holi, Raksha Bandhan, and seasonal celebrations.',
    to: getCategoryPath('special-collections'),
    icon: Sparkles,
    topBarClass: 'bg-sage-green',
    iconClasses: 'border-sage-green/40 bg-sage-surface/55 text-walnut-brown',
  },
  {
    key: 'family-celebrations',
    tag: 'Everyday Joy',
    title: 'Family Celebrations',
    description:
      'Freshly prepared sweets for birthdays, anniversaries, housewarmings, and joyful family moments.',
    to: CUSTOMER_ROUTES.SHOP,
    icon: Users,
    topBarClass: 'bg-amber-glow',
    iconClasses: 'border-amber-glow/55 bg-amber-glow/25 text-walnut-brown',
  },
  {
    key: 'gift-collections',
    tag: 'Assorted Hampers',
    title: 'Gift Collections',
    description:
      'Curated assorted sweet and dry-fruit gift boxes ready for corporate or personal gifting.',
    to: getCategoryPath('gift-boxes'),
    icon: Gift,
    topBarClass: 'bg-sage-green',
    iconClasses: 'border-sage-green/40 bg-sage-surface/55 text-walnut-brown',
  },
];

/**
 * "Sweets for Special Occasions" section for the Ramesh Sweet Shop Homepage (Sub-phase 05.6).
 * Highlights Wedding, Festivals, Family Celebrations, and Gift Collections with
 * honest bulk-enquiry navigation to /contact (zero invented lead-times or discounts).
 */
export function SpecialOccasionsSection({
  occasions = OCCASION_COLLECTIONS,
  className = '',
}) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const resolvedOccasions =
    Array.isArray(occasions) && occasions.length > 0
      ? occasions
      : OCCASION_COLLECTIONS;

  const initialCardState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 16 };

  return (
    <section
      aria-label="Sweets for Special Occasions"
      className={`border-b border-walnut-brown/10 bg-pure-white py-14 sm:py-20 ${className}`.trim()}
    >
      <Container>
        <SectionHeading
          eyebrow="Celebrating Every Milestone"
          title="Sweets for Special Occasions"
          subtitle="From auspicious weddings and festive gatherings to heartfelt family gifting, find thoughtfully packed mithai assortments for every occasion."
          align="center"
        />

        {/* 4 Canonical Occasion Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {resolvedOccasions.map((occasion, index) => {
            const IconComponent = occasion.icon || Gift;
            return (
              <motion.div
                key={occasion.key || occasion.title || index}
                initial={initialCardState}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: prefersReducedMotion ? 0 : Math.min(index * 0.06, 0.24),
                  ease: 'easeOut',
                }}
                className="h-full"
              >
                <Link
                  to={occasion.to || CUSTOMER_ROUTES.SHOP}
                  className="focus-heritage group relative flex h-full flex-col overflow-hidden rounded-2xl border border-walnut-brown/15 bg-warm-cream/45 shadow-[0_6px_22px_-8px_rgba(47,59,36,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:border-sage-green/55 hover:bg-pure-white hover:shadow-[0_14px_30px_-10px_rgba(47,59,36,0.16)]"
                >
                  {/* Top Heritage Accent Bar */}
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-full shrink-0 ${occasion.topBarClass || 'bg-amber-glow'}`}
                  />

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-2xs ${occasion.iconClasses || 'border-amber-glow/55 bg-amber-glow/25 text-walnut-brown'}`}
                      >
                        <IconComponent className="h-5 w-5" aria-hidden="true" />
                      </span>

                      {occasion.tag && (
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-walnut-brown/65">
                          {occasion.tag}
                        </span>
                      )}
                    </div>

                    <h3 className="heading-card mt-4 transition-colors group-hover:text-sage-green">
                      {occasion.title}
                    </h3>

                    <p className="body-default mt-2 flex-1 text-xs sm:text-sm text-walnut-brown/80">
                      {occasion.description}
                    </p>

                    <div className="mt-5 inline-flex items-center gap-1.5 border-t border-walnut-brown/10 pt-4 text-xs font-semibold text-sage-green transition-colors group-hover:text-walnut-brown">
                      <span>Explore Collection</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Custom / Festive Bulk Enquiry Callout */}
        <motion.div
          initial={initialCardState}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.45,
            ease: 'easeOut',
          }}
          className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-walnut-brown/15 bg-warm-cream/65 px-5 py-5 sm:flex-row sm:items-center sm:px-7"
        >
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sage-green/35 bg-pure-white text-sage-green shadow-2xs">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-walnut-brown sm:text-lg">
                Planning a wedding or festive bulk order?
              </h3>
              <p className="mt-0.5 text-xs text-walnut-brown/80 sm:text-sm">
                Connect directly with our Chunar counter for assortment
                enquiries and availability.
              </p>
            </div>
          </div>

          <SecondaryButton
            variant="outline"
            size="md"
            onClick={() => navigate(CUSTOMER_ROUTES.CONTACT)}
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            className="shrink-0"
          >
            Contact our Chunar store
          </SecondaryButton>
        </motion.div>
      </Container>
    </section>
  );
}

export default SpecialOccasionsSection;
