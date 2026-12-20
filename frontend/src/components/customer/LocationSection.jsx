import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  Navigation,
  Phone,
  Store,
} from 'lucide-react';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import {
  BRAND_NAME,
  LOCATION_SUMMARY,
} from '../../utils/brandConfig.js';
import {
  BUTTON_BASE_CLASSES,
  BUTTON_SIZE_CLASSES,
} from '../../utils/uiHelpers.js';
import Badge from '../common/Badge.jsx';
import Container from '../common/Container.jsx';
import SecondaryButton from '../common/SecondaryButton.jsx';
import SectionHeading from '../common/SectionHeading.jsx';

const DEFAULT_GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Chunar+Tehsil+Kachari+Chunar+Mirzapur+Uttar+Pradesh';

function ChunarLandmarkMapArtwork({ googleMapsUrl }) {
  return (
    <div className="relative flex h-full min-h-[290px] w-full flex-col justify-between overflow-hidden rounded-xl border border-walnut-brown/15 bg-gradient-to-br from-warm-cream via-warm-cream/70 to-sage-green-tint p-5">
      {/* Decorative Map Grid & Road Vectors */}
      <svg
        viewBox="0 0 600 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Subtle Sage Green Parks / Landmarks */}
        <rect
          x="36"
          y="34"
          width="148"
          height="92"
          rx="16"
          fill="#6B8F47"
          fillOpacity="0.18"
        />
        <rect
          x="408"
          y="176"
          width="156"
          height="104"
          rx="18"
          fill="#6B8F47"
          fillOpacity="0.16"
        />

        {/* Secondary Neighborhood Streets */}
        <path
          d="M0 98H600M0 226H600M148 0V320M448 0V320"
          stroke="#2F3B24"
          strokeOpacity="0.11"
          strokeWidth="8"
        />

        {/* Primary Chunar Tehsil / Kachari Approach Road */}
        <path
          d="M-20 272C120 218 220 156 312 146C414 134 504 92 620 48"
          stroke="#FFFFFF"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M-20 272C120 218 220 156 312 146C414 134 504 92 620 48"
          stroke="#6B8F47"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeDasharray="8 8"
          strokeLinecap="round"
        />

        {/* Location Halo */}
        <circle cx="300" cy="148" r="46" fill="#E8B87A" fillOpacity="0.24" />
        <circle
          cx="300"
          cy="148"
          r="28"
          fill="#E8B87A"
          fillOpacity="0.34"
          stroke="#6B8F47"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
      </svg>

      {/* Top Landmark Context Tag */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-walnut-brown/15 bg-pure-white/95 px-3 py-1 text-xs font-semibold text-walnut-brown shadow-2xs backdrop-blur-xs">
          <MapPin className="h-3.5 w-3.5 text-sage-green" aria-hidden="true" />
          <span>Chunar Tehsil / Kachari Area</span>
        </span>

        <span className="rounded-full border border-sage-green/40 bg-sage-surface/75 px-2.5 py-1 text-[11px] font-semibold text-walnut-brown">
          Chunar • Mirzapur, UP
        </span>
      </div>

      {/* Centered Heritage Pin Plaque */}
      <div className="relative z-10 my-6 flex flex-col items-center justify-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-pure-white bg-orange-red text-pure-white shadow-md">
          <MapPin className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="mt-2.5 rounded-xl border border-walnut-brown/15 bg-pure-white/95 px-4 py-2 shadow-sm backdrop-blur-xs">
          <p className="font-display text-sm font-semibold text-walnut-brown">
            {BRAND_NAME}
          </p>
          <p className="text-[11px] font-medium text-walnut-brown/75">
            Near Chunar Tehsil / Kachari
          </p>
        </div>
      </div>

      {/* Bottom Interactive Map Action */}
      <div className="relative z-10 flex justify-end">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-heritage inline-flex items-center gap-1.5 rounded-xl border border-walnut-brown/20 bg-pure-white/95 px-3.5 py-2 text-xs font-semibold text-walnut-brown shadow-xs transition-colors hover:border-sage-green hover:text-sage-green"
        >
          <Navigation className="h-3.5 w-3.5 text-sage-green" aria-hidden="true" />
          <span>Open in Google Maps</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

/**
 * Store Location & Hours section for the Ramesh Sweet Shop Homepage (Sub-phase 05.9).
 * Accepts optional live businessSettings without fabricating phone numbers, hours, or pins.
 */
export function LocationSection({ businessSettings = null, className = '' }) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const shopAddress = businessSettings?.address || LOCATION_SUMMARY;
  const openingHoursSummary =
    businessSettings?.operatingHours?.summary ||
    businessSettings?.openingHours ||
    businessSettings?.businessHours ||
    '';
  const contactPhone =
    businessSettings?.contact?.phone || businessSettings?.phone || '';
  const contactWhatsapp =
    businessSettings?.contact?.whatsappNumber ||
    businessSettings?.whatsappNumber ||
    '';

  const googleMapsUrl =
    businessSettings?.mapCoordinates?.googleMapsUrl || DEFAULT_GOOGLE_MAPS_URL;
  const embedUrl = businessSettings?.mapCoordinates?.embedUrl || '';

  const initialMotion = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 18 };

  return (
    <section
      aria-label="Find Ramesh Sweet Shop"
      className={`border-b border-walnut-brown/10 bg-warm-cream py-14 sm:py-20 ${className}`.trim()}
    >
      <Container>
        <SectionHeading
          eyebrow="Visit Our Store • Chunar, Mirzapur"
          title="Find Ramesh Sweet Shop"
          subtitle="Visit our counter near Chunar Tehsil / Kachari for fresh sweets, or place your order online for Home Delivery and zero-fee Store Pickup."
          align="center"
        />

        {/* 2-Column Store Details + Map Showcase */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Store Information Card */}
          <motion.div
            initial={initialMotion}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.5,
              ease: 'easeOut',
            }}
            className="lg:col-span-5"
          >
            <div className="surface-card flex h-full flex-col justify-between p-6 sm:p-7">
              <div>
                <Badge
                  variant="sage"
                  size="sm"
                  icon={<Store className="h-3.5 w-3.5 text-sage-green" aria-hidden="true" />}
                >
                  Zero-Fee Store Pickup Counter
                </Badge>

                <h3 className="heading-card mt-4 text-xl text-walnut-brown sm:text-2xl">
                  {BRAND_NAME}
                </h3>

                <div className="mt-5 space-y-4 border-t border-walnut-brown/12 pt-5 text-sm">
                  {/* Confirmed Location */}
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-glow/55 bg-amber-glow/25 text-walnut-brown">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-walnut-brown/65">
                        Store Address
                      </p>
                      <p className="mt-0.5 leading-relaxed font-medium text-walnut-brown">
                        {shopAddress}
                      </p>
                    </div>
                  </div>

                  {/* Opening Hours Slot */}
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sage-green/40 bg-sage-surface/55 text-walnut-brown">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-walnut-brown/65">
                        Opening Hours
                      </p>
                      <p className="mt-0.5 leading-relaxed text-walnut-brown/85">
                        {openingHoursSummary ||
                          'Store hours will be updated upon owner confirmation'}
                      </p>
                    </div>
                  </div>

                  {/* Phone / WhatsApp Slot */}
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-walnut-brown/15 bg-warm-cream text-walnut-brown">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-walnut-brown/65">
                        Phone &amp; WhatsApp
                      </p>
                      {contactPhone || contactWhatsapp ? (
                        <div className="mt-0.5 space-y-1 text-walnut-brown/90">
                          {contactPhone && (
                            <p>
                              <a
                                href={`tel:${contactPhone}`}
                                className="focus-heritage rounded font-medium hover:text-sage-green"
                              >
                                {contactPhone}
                              </a>
                            </p>
                          )}
                          {contactWhatsapp && contactWhatsapp !== contactPhone && (
                            <p className="text-xs text-walnut-brown/75">
                              WhatsApp: {contactWhatsapp}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="mt-0.5 leading-relaxed text-walnut-brown/85">
                          Phone &amp; WhatsApp details pending owner confirmation
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-7 flex flex-col gap-3 border-t border-walnut-brown/12 pt-5 sm:flex-row sm:flex-wrap">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${BUTTON_BASE_CLASSES} ${BUTTON_SIZE_CLASSES.md} bg-walnut-brown text-pure-white shadow-sm hover:bg-forest-moss-hover active:bg-walnut-brown-dark`}
                >
                  <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Get Directions</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>

                <SecondaryButton
                  variant="outline"
                  size="md"
                  onClick={() => navigate(CUSTOMER_ROUTES.CONTACT)}
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Contact &amp; Enquiry
                </SecondaryButton>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Map / Landmark Frame */}
          <motion.div
            initial={initialMotion}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.5,
              delay: prefersReducedMotion ? 0 : 0.08,
              ease: 'easeOut',
            }}
            className="lg:col-span-7"
          >
            <div className="surface-card flex h-full min-h-[320px] flex-col overflow-hidden p-4 sm:p-5">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={`Map showing ${BRAND_NAME} location`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="min-h-[290px] w-full flex-1 rounded-xl border border-walnut-brown/15"
                />
              ) : (
                <div className="flex flex-1 flex-col">
                  <ChunarLandmarkMapArtwork googleMapsUrl={googleMapsUrl} />
                </div>
              )}

              <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-sage-green/35 bg-sage-surface/40 px-3.5 py-2.5 text-xs text-walnut-brown/85">
                <Info
                  className="h-4 w-4 shrink-0 text-sage-green"
                  aria-hidden="true"
                />
                <span>
                  {embedUrl
                    ? `${BRAND_NAME} — ${shopAddress}`
                    : 'Approximate Chunar Tehsil / Kachari landmark shown — exact shop pin will be updated upon owner confirmation.'}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

export default LocationSection;
