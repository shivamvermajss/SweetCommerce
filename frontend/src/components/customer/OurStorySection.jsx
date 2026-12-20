import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  HeartHandshake,
  Leaf,
  MapPin,
  PackageCheck,
  Sparkles,
} from 'lucide-react';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import {
  BRAND_NAME,
  LOCATION_SUMMARY,
} from '../../utils/brandConfig.js';
import Container from '../common/Container.jsx';
import SecondaryButton from '../common/SecondaryButton.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const CRAFT_HIGHLIGHTS = [
  {
    key: 'recipes',
    title: 'Authentic Recipes',
    description: 'Traditional methods crafted with care for rich mithai taste.',
    icon: Sparkles,
    iconClasses: 'bg-amber-glow/25 text-walnut-brown',
  },
  {
    key: 'packing',
    title: 'Careful Hygienic Packing',
    description: 'Cleanly boxed portions for safe pickup and home delivery.',
    icon: PackageCheck,
    iconClasses: 'bg-sage-surface/55 text-walnut-brown',
  },
  {
    key: 'hospitality',
    title: 'Warm Hospitality',
    description: 'Friendly counter care and attentive Chunar service.',
    icon: HeartHandshake,
    iconClasses: 'bg-warm-cream text-walnut-brown',
  },
];

function HeritageKitchenArtwork() {
  return (
    <svg
      viewBox="0 0 360 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full max-w-[300px]"
      aria-hidden="true"
    >
      {/* Subtle Heritage Arch Silhouette */}
      <path
        d="M58 196V96C58 55 112 26 180 26C248 26 302 55 302 96V196"
        fill="#FFFFFF"
        fillOpacity="0.88"
        stroke="#2F3B24"
        strokeOpacity="0.22"
        strokeWidth="2"
      />
      <path
        d="M72 196V100C72 65 120 40 180 40C240 40 288 65 288 100V196"
        stroke="#6B8F47"
        strokeOpacity="0.45"
        strokeWidth="1.25"
        strokeDasharray="4 4"
      />

      {/* Brass Kadhai / Traditional Sweet Pan & Diya Glow */}
      <path
        d="M116 140C116 168 144 184 180 184C216 184 244 168 244 140H116Z"
        fill="#E8B87A"
        fillOpacity="0.95"
        stroke="#2F3B24"
        strokeWidth="2"
      />
      {/* Brass Handles */}
      <path
        d="M116 144C106 144 102 152 108 158C111 161 116 160 119 156"
        stroke="#2F3B24"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M244 144C254 144 258 152 252 158C249 161 244 160 241 156"
        stroke="#2F3B24"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Mithai Pyramid Inside Vessel */}
      <circle cx="160" cy="128" r="14" fill="#F4F1E8" stroke="#2F3B24" strokeWidth="1.6" />
      <circle cx="200" cy="128" r="14" fill="#F4F1E8" stroke="#2F3B24" strokeWidth="1.6" />
      <circle cx="180" cy="116" r="15" fill="#FFFFFF" stroke="#2F3B24" strokeWidth="1.8" />
      <circle cx="180" cy="116" r="5" fill="#6B8F47" fillOpacity="0.8" />

      {/* Aromatic Warmth / Steam Curves */}
      <path
        d="M150 94C146 84 152 76 148 68"
        stroke="#6B8F47"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M180 90C176 78 184 70 180 60"
        stroke="#6B8F47"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M210 94C206 84 212 76 208 68"
        stroke="#6B8F47"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Counter Surface Line */}
      <line
        x1="44"
        y1="196"
        x2="316"
        y2="196"
        stroke="#2F3B24"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function resolveStoryParagraphs(customStory, locationText) {
  if (Array.isArray(customStory) && customStory.length > 0) {
    return customStory.filter((p) => typeof p === 'string' && p.trim().length > 0);
  }

  if (typeof customStory === 'string' && customStory.trim().length > 0) {
    return customStory
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  return [
    `At ${BRAND_NAME}, every sweet begins with traditional Indian sweet-making craft, careful ingredient selection, and clean preparation tailored for everyday family moments and auspicious occasions.`,
    `Serving guests ${locationText}, our counter pairs hygienic packing with warm personal hospitality—so whether you drop by in person for zero-fee Store Pickup or schedule a Home Delivery order, each box arrives with care.`,
  ];
}

/**
 * Heritage "Our Story" section for the Ramesh Sweet Shop Homepage (Sub-phase 05.5).
 * Accepts optional owner-confirmed { storyImageUrl, customStory } without invented business history.
 */
export function OurStorySection({
  storyImageUrl = '',
  customStory = '',
  className = '',
}) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const hasStoryImage =
    typeof storyImageUrl === 'string' && storyImageUrl.trim().length > 0;
  const locationPhrase = LOCATION_SUMMARY.replace(/^Near\b/, 'near');
  const storyParagraphs = resolveStoryParagraphs(customStory, locationPhrase);

  const initialMotion = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 18 };

  return (
    <section
      aria-label="Our Story"
      className={`border-b border-walnut-brown/10 bg-gradient-to-br from-warm-cream via-warm-cream/90 to-sage-green-tint py-14 sm:py-20 ${className}`.trim()}
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Framed Heritage Shop Visual Card */}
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
            <div className="surface-card overflow-hidden p-3.5 sm:p-5">
              <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-walnut-brown/12 bg-gradient-to-b from-sage-surface/45 via-warm-cream/65 to-pure-white p-4">
                {hasStoryImage ? (
                  <img
                    src={storyImageUrl}
                    alt={`${BRAND_NAME} counter and kitchen in Chunar, Mirzapur`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <div className="flex flex-1 items-center justify-center">
                      <HeritageKitchenArtwork />
                    </div>
                    <div className="mt-2 w-full rounded-xl border border-walnut-brown/12 bg-pure-white/95 px-3.5 py-2.5 text-center shadow-2xs">
                      <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-walnut-brown/80">
                        <Camera
                          className="h-3.5 w-3.5 shrink-0 text-sage-green"
                          aria-hidden="true"
                        />
                        <span>
                          {BRAND_NAME} — Authentic Shop &amp; Kitchen Visual
                          Pending Owner Photo
                        </span>
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Storefront Metadata Footer Bar */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-walnut-brown/80">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>{LOCATION_SUMMARY}</span>
                </p>

                <span className="badge-fresh text-[11px]">
                  <Leaf
                    className="h-3 w-3 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>Pure Vegetarian</span>
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Heritage Story Heading, Prose & Craft Highlights */}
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
            <SectionHeading
              eyebrow="Our Craft & Commitment • Chunar, Mirzapur"
              title="A TRADITION OF SWEETNESS."
              align="left"
            />

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-walnut-brown/85 sm:text-base">
              {storyParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {/* 3 Craft Highlights */}
            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {CRAFT_HIGHLIGHTS.map((item) => {
                const IconComponent = item.icon;
                return (
                  <article
                    key={item.key}
                    className="rounded-2xl border border-walnut-brown/12 bg-pure-white/95 p-4 shadow-[0_4px_16px_-6px_rgba(47,59,36,0.08)]"
                  >
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${item.iconClasses}`}
                    >
                      <IconComponent className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 font-display text-sm font-semibold text-walnut-brown">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-walnut-brown/75">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Story Page CTA */}
            <div className="mt-7">
              <SecondaryButton
                variant="outline"
                size="lg"
                onClick={() => navigate(CUSTOMER_ROUTES.ABOUT)}
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Read Our Full Story
              </SecondaryButton>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

export default OurStorySection;
