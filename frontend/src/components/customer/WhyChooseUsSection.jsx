import { motion, useReducedMotion } from 'framer-motion';
import {
  Leaf,
  PackageCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import Container from '../common/Container.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const WHY_CHOOSE_US_HIGHLIGHTS = [
  {
    key: 'traditional-taste',
    title: 'Traditional Taste',
    description:
      'Classic Indian recipes crafted to honour authentic regional flavours.',
    icon: Sparkles,
    badgeClasses: 'border-amber-glow/55 bg-amber-glow/25 text-walnut-brown',
    accentDot: 'bg-amber-glow',
  },
  {
    key: 'quality-products',
    title: 'Quality Products',
    description:
      'Prepared with care, pure vegetarian standards, and transparent shelf-life guidance.',
    icon: Leaf,
    badgeClasses: 'border-sage-green/40 bg-sage-surface/55 text-walnut-brown',
    accentDot: 'bg-sage-green',
  },
  {
    key: 'careful-packaging',
    title: 'Careful Packaging',
    description:
      'Hygienic, secure sweet boxes designed to preserve freshness during transit and gifting.',
    icon: PackageCheck,
    badgeClasses: 'border-amber-glow/55 bg-amber-glow/25 text-walnut-brown',
    accentDot: 'bg-amber-glow',
  },
  {
    key: 'online-ordering',
    title: 'Convenient Online Ordering',
    description:
      'Browse categories, choose exact weight packs (250g, 500g, 1kg), and order in minutes.',
    icon: ShoppingBag,
    badgeClasses: 'border-sage-green/40 bg-sage-surface/55 text-walnut-brown',
    accentDot: 'bg-sage-green',
  },
  {
    key: 'home-delivery',
    title: 'Home Delivery',
    description:
      'Doorstep delivery across owner-approved serviceable areas in Chunar, Mirzapur.',
    icon: Truck,
    badgeClasses: 'border-amber-glow/55 bg-amber-glow/25 text-walnut-brown',
    accentDot: 'bg-amber-glow',
  },
  {
    key: 'store-pickup',
    title: 'Store Pickup',
    description:
      'Order online ahead of time and collect freshly packed boxes at our Chunar counter with zero delivery fee.',
    icon: Store,
    badgeClasses: 'border-sage-green/40 bg-sage-surface/55 text-walnut-brown',
    accentDot: 'bg-sage-green',
  },
];

/**
 * "Why Choose Us" trust pillars section for the Ramesh Sweet Shop Homepage (Sub-phase 05.7).
 * Presents 6 verified value highlights cleanly with zero fabricated claims.
 */
export function WhyChooseUsSection({
  highlights = WHY_CHOOSE_US_HIGHLIGHTS,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();

  const resolvedHighlights =
    Array.isArray(highlights) && highlights.length > 0
      ? highlights
      : WHY_CHOOSE_US_HIGHLIGHTS;

  const initialCardState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 16 };

  return (
    <section
      aria-label="Why Choose Us"
      className={`border-b border-walnut-brown/10 bg-warm-cream py-14 sm:py-20 ${className}`.trim()}
    >
      <Container>
        <SectionHeading
          eyebrow="The Ramesh Sweet Shop Promise"
          title="Why Choose Us"
          subtitle="Thoughtfully prepared sweets, honest service, and convenient ordering tailored for families across Chunar and nearby areas."
          align="center"
        />

        {/* Responsive 3-Column Highlights Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {resolvedHighlights.map((item, index) => {
            const IconComponent = item.icon || Sparkles;
            return (
              <motion.article
                key={item.key || item.title || index}
                initial={initialCardState}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: prefersReducedMotion ? 0 : Math.min(index * 0.06, 0.3),
                  ease: 'easeOut',
                }}
                className="flex h-full flex-col rounded-2xl border border-walnut-brown/15 bg-pure-white p-6 shadow-[0_6px_22px_-8px_rgba(47,59,36,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:border-sage-green/50 hover:shadow-[0_14px_28px_-10px_rgba(47,59,36,0.14)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${item.badgeClasses || 'border-amber-glow/55 bg-amber-glow/25 text-walnut-brown'}`}
                  >
                    <IconComponent className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${item.accentDot || 'bg-amber-glow'}`}
                  />
                </div>

                <h3 className="heading-card mt-5 text-walnut-brown">
                  {item.title}
                </h3>

                <p className="body-default mt-2 flex-1 text-sm text-walnut-brown/80">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export default WhyChooseUsSection;
