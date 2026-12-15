import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { PLACEHOLDER_CATEGORIES } from '../../utils/placeholderCatalog.js';
import Container from '../common/Container.jsx';
import SecondaryButton from '../common/SecondaryButton.jsx';
import SectionHeading from '../common/SectionHeading.jsx';
import { CategoryCard } from './CategoryCard.jsx';

/**
 * Responsive "Shop By Category" section for the Ramesh Sweet Shop Homepage (Sub-phase 05.3).
 * Accepts optional live categories from API and falls back to PLACEHOLDER_CATEGORIES.
 */
export function ShopByCategorySection({
  categories = PLACEHOLDER_CATEGORIES,
  className = '',
}) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const resolvedCategories =
    Array.isArray(categories) && categories.length > 0
      ? categories
      : PLACEHOLDER_CATEGORIES;

  const initialCardState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 16 };

  return (
    <section
      aria-label="Shop By Category"
      className={`border-b border-walnut-brown/10 bg-warm-cream py-14 sm:py-20 ${className}`.trim()}
    >
      <Container>
        <SectionHeading
          eyebrow="Curated Mithai & Savouries"
          title="Shop By Category"
          subtitle="Explore our traditional sweet varieties, freshly prepared batches, namkeen, and festive gift assortments."
          align="center"
        />

        {/* Responsive Category Grid (1 col -> 2 cols sm -> 3 cols md -> 4 cols lg) */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:mt-12 lg:grid-cols-4 lg:gap-6">
          {resolvedCategories.map((category, index) => (
            <motion.div
              key={category.slug || category.name || index}
              initial={initialCardState}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.45,
                delay: prefersReducedMotion ? 0 : Math.min(index * 0.05, 0.35),
                ease: 'easeOut',
              }}
              className="h-full"
            >
              <CategoryCard category={category} />
            </motion.div>
          ))}
        </div>

        {/* Centered Browse All CTA */}
        <div className="mt-10 flex justify-center sm:mt-12">
          <SecondaryButton
            variant="outline"
            size="lg"
            onClick={() => navigate(CUSTOMER_ROUTES.SHOP)}
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Browse All Sweets
          </SecondaryButton>
        </div>
      </Container>
    </section>
  );
}

export default ShopByCategorySection;
