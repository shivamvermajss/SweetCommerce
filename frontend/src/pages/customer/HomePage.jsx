import { useEffect } from 'react';
import {
  BestSellersSection,
  BrandIntroSection,
  CustomerReviewsSection,
  HeroSection,
  LocationSection,
  OurStorySection,
  ShopByCategorySection,
  SpecialOccasionsSection,
  WhyChooseUsSection,
} from '../../components/index.js';

const HOME_PAGE_TITLE =
  'Ramesh Sweet Shop | Har Khushi Mein Mithaas — Chunar, Mirzapur';

/**
 * Customer Storefront Homepage (/).
 * Composes all 9 Phase 05 heritage storefront sections with alternating surface contrast
 * and optional API-ready prop pass-through for Phase 16 full-stack wiring.
 */
export function HomePage({
  heroImageUrl,
  tagline,
  categories,
  bestSellers,
  onAddToCart,
  storyImageUrl,
  customStory,
  reviews,
  onSubmitReview,
  businessSettings = null,
}) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = HOME_PAGE_TITLE;

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="w-full">
      {/* 05.1: Modern Indian Heritage Hero Section */}
      <HeroSection heroImageUrl={heroImageUrl} tagline={tagline} />

      {/* 05.2: Brand Introduction Section */}
      <BrandIntroSection />

      {/* 05.3: Shop By Category Grid */}
      <ShopByCategorySection categories={categories} />

      {/* 05.4: Best Selling Sweets Grid */}
      <BestSellersSection products={bestSellers} onAddToCart={onAddToCart} />

      {/* 05.5: Our Story Section */}
      <OurStorySection
        storyImageUrl={storyImageUrl}
        customStory={customStory}
      />

      {/* 05.6: Sweets for Special Occasions */}
      <SpecialOccasionsSection />

      {/* 05.7: Why Choose Us Promise Highlights */}
      <WhyChooseUsSection />

      {/* 05.8: Customer Reviews & Feedback Modal */}
      <CustomerReviewsSection
        reviews={reviews}
        onSubmitReview={onSubmitReview}
      />

      {/* 05.9: Store Location, Pickup Counter & Directions */}
      <LocationSection businessSettings={businessSettings} />
    </div>
  );
}

export default HomePage;
