import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  FileText,
  Leaf,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  ADMIN_ROUTES,
  CUSTOMER_ROUTES,
  getCategoryPath,
} from '../../routes/routePaths.js';
import {
  BRAND_NAME,
  LOCATION_SUMMARY,
} from '../../utils/brandConfig.js';
import BrandLogo from '../common/BrandLogo.jsx';
import Container from '../common/Container.jsx';
import Modal from '../common/Modal.jsx';
import SecondaryButton from '../common/SecondaryButton.jsx';

const QUICK_LINKS = [
  { label: 'Home', to: CUSTOMER_ROUTES.HOME },
  { label: 'Our Sweets', to: CUSTOMER_ROUTES.SHOP },
  { label: 'Track Order', to: CUSTOMER_ROUTES.TRACK_ORDER },
  { label: 'My Orders', to: CUSTOMER_ROUTES.MY_ORDERS },
  { label: 'About Us', to: CUSTOMER_ROUTES.ABOUT },
  { label: 'Contact Us', to: CUSTOMER_ROUTES.CONTACT },
];

const DEFAULT_CATEGORIES = [
  { name: 'Kaju Sweets', slug: 'kaju-sweets' },
  { name: 'Ladoo', slug: 'ladoo' },
  { name: 'Bengali Sweets', slug: 'bengali-sweets' },
  { name: 'Milk Sweets', slug: 'milk-sweets' },
  { name: 'Namkeen', slug: 'namkeen' },
  { name: 'Dry Fruits', slug: 'dry-fruits' },
  { name: 'Gift Boxes', slug: 'gift-boxes' },
  { name: 'Special Collections', slug: 'special-collections' },
];

const POLICY_MODAL_CONTENT = {
  privacy: {
    key: 'privacy',
    label: 'Privacy Policy',
    subtitle: 'Pre-Launch Disclosure • Owner Finalization Pending (#14/#15)',
    icon: ShieldCheck,
    paragraphs: [
      'Ramesh Sweet Shop collects only the customer information necessary to process sweet orders, coordinate Home Delivery in serviceable Chunar areas, or prepare Store Pickup orders.',
      'Delivery addresses, contact phone numbers, and order histories are kept private and are not sold or shared with unrelated third-party marketers.',
      'Full legal privacy disclosures, data retention periods, and customer grievance contact details will be published here once finalized by the shop owner prior to public launch.',
    ],
  },
  terms: {
    key: 'terms',
    label: 'Terms & Conditions',
    subtitle: 'Pre-Launch Disclosure • Owner Finalization Pending (#14/#15)',
    icon: FileText,
    paragraphs: [
      'Product listings display weight-based options (such as 250g, 500g, and 1kg packs) and are fulfilled subject to daily fresh batch availability.',
      'Customers may choose between Home Delivery in eligible Chunar neighbourhoods or Store Pickup near Chunar Tehsil / Kachari, Chunar, Mirzapur.',
      'Final storefront terms covering minimum order amounts, delivery charges, pickup window slots, payment acceptance rules (COD and online Razorpay), and bulk festive bookings will be locked upon owner confirmation.',
    ],
  },
  refund: {
    key: 'refund',
    label: 'Refund & Cancellation Policy',
    subtitle: 'Pre-Launch Disclosure • Owner Finalization Pending (#14/#15)',
    icon: RotateCcw,
    paragraphs: [
      'Because traditional Indian sweets and namkeen are freshly prepared perishable food items, cancellations are generally supported only before kitchen preparation or packing begins.',
      'If an order arrives damaged, incomplete, or incorrect, customers are encouraged to contact the shop promptly with their Order Number so the team can verify and resolve the issue.',
      'Exact cancellation cutoff windows, freshness guarantees, and refund processing timelines (for Cash on Delivery vs. online payments) are pending final confirmation from the Ramesh Sweet Shop owner.',
    ],
  },
};

function SocialGlyph({ platform }) {
  if (platform === 'instagram') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }

  if (platform === 'facebook') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

const SOCIAL_CHANNELS = [
  { key: 'instagram', label: 'Instagram' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'whatsapp', label: 'WhatsApp' },
];

/**
 * Multi-column Modern Indian Heritage storefront footer for Ramesh Sweet Shop.
 * Supports optional live categories, businessSettings, and socialLinks props while
 * keeping unconfirmed contact/policy details honest and interactive.
 */
export function Footer({
  categories,
  businessSettings = null,
  socialLinks = null,
}) {
  const [activeDialog, setActiveDialog] = useState(null);

  const resolvedCategories =
    Array.isArray(categories) && categories.length > 0
      ? categories
      : DEFAULT_CATEGORIES;

  const resolvedSocial = socialLinks || businessSettings?.socialLinks || {};
  const shopLocation = businessSettings?.address || LOCATION_SUMMARY;
  const shopPhone = businessSettings?.phone || businessSettings?.whatsappNumber;
  const shopEmail = businessSettings?.email;
  const shopHours =
    businessSettings?.openingHours || businessSettings?.businessHours;
  const hasConfirmedContactOrHours = Boolean(
    shopPhone || shopEmail || shopHours
  );

  const currentYear = new Date().getFullYear();

  const openSocialInfoModal = (channelLabel) => {
    setActiveDialog({
      title: `${BRAND_NAME} on ${channelLabel}`,
      subtitle: 'Social Channel Link • Pending Owner Confirmation',
      icon: MapPin,
      paragraphs: [
        `Our official ${channelLabel} link will be connected once verified by the ${BRAND_NAME} store owner prior to launch.`,
        `In the meantime, you can browse fresh sweets online, track active orders, or visit our store ${LOCATION_SUMMARY}.`,
      ],
    });
  };

  const openPolicyModal = (policyKey) => {
    const policy = POLICY_MODAL_CONTENT[policyKey];
    if (!policy) {
      return;
    }

    setActiveDialog({
      title: policy.label,
      subtitle: policy.subtitle,
      icon: policy.icon,
      paragraphs: policy.paragraphs,
    });
  };

  const DialogIcon = activeDialog?.icon;

  return (
    <footer className="mt-auto border-t border-amber-glow/30 bg-walnut-brown text-warm-cream">
      <Container className="py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Business Introduction */}
          <div className="space-y-4">
            <BrandLogo
              variant="light"
              size="md"
              showTagline
              to={CUSTOMER_ROUTES.HOME}
            />

            <p className="text-sm leading-relaxed text-warm-cream/85">
              Serving traditional Indian sweets crafted with everyday freshness,
              authentic ingredients, and care — available for convenient Home
              Delivery and Store Pickup in Chunar, Mirzapur, Uttar Pradesh.
            </p>

            {/* Pure Veg & Freshness Pill (#6B8F47 Sage Green) */}
            <div className="inline-flex items-center gap-2 rounded-full border border-sage-green/55 bg-sage-green/20 px-3 py-1 text-xs font-semibold text-warm-cream">
              <Leaf
                className="h-3.5 w-3.5 shrink-0 text-sage-green"
                aria-hidden="true"
              />
              <span>100% Pure Veg • Prepared Fresh Daily</span>
            </div>

            {/* Social Links */}
            <div className="pt-1">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-glow">
                Connect With Us
              </p>
              <div className="flex items-center gap-2.5">
                {SOCIAL_CHANNELS.map((channel) => {
                  const configuredUrl = resolvedSocial?.[channel.key];
                  const sharedClasses =
                    'focus-heritage inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-warm-cream/20 bg-warm-cream/10 text-warm-cream transition-colors duration-150 hover:border-amber-glow hover:bg-amber-glow hover:text-walnut-brown';

                  if (
                    typeof configuredUrl === 'string' &&
                    configuredUrl.trim().length > 0
                  ) {
                    return (
                      <a
                        key={channel.key}
                        href={configuredUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${BRAND_NAME} on ${channel.label}`}
                        className={sharedClasses}
                      >
                        <SocialGlyph platform={channel.key} />
                      </a>
                    );
                  }

                  return (
                    <button
                      key={channel.key}
                      type="button"
                      onClick={() => openSocialInfoModal(channel.label)}
                      aria-label={`${channel.label} link status for ${BRAND_NAME}`}
                      title={`${channel.label} (pending owner confirmation)`}
                      className={sharedClasses}
                    >
                      <SocialGlyph platform={channel.key} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Column 2: Quick Navigation Links */}
          <div>
            <h3 className="font-display text-base font-semibold tracking-wide text-amber-glow">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="focus-heritage group inline-flex items-center gap-1.5 rounded text-sm text-warm-cream/85 transition-colors duration-150 hover:text-amber-glow"
                  >
                    <ChevronRight
                      className="h-3.5 w-3.5 text-amber-glow/75 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-amber-glow"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Sweet Categories */}
          <div>
            <h3 className="font-display text-base font-semibold tracking-wide text-amber-glow">
              Sweet Categories
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-y-2.5">
              {resolvedCategories.map((category) => (
                <li key={category.slug || category.name}>
                  <Link
                    to={getCategoryPath(category.slug)}
                    className="focus-heritage group inline-flex items-center gap-1.5 rounded text-sm text-warm-cream/85 transition-colors duration-150 hover:text-amber-glow"
                  >
                    <ChevronRight
                      className="h-3.5 w-3.5 text-amber-glow/75 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-amber-glow"
                      aria-hidden="true"
                    />
                    <span>{category.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Store Location, Hours & Policies */}
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-base font-semibold tracking-wide text-amber-glow">
                Store Location &amp; Hours
              </h3>

              <div className="mt-4 space-y-3 text-sm text-warm-cream/85">
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-glow"
                    aria-hidden="true"
                  />
                  <span>{shopLocation}</span>
                </p>

                {hasConfirmedContactOrHours ? (
                  <>
                    {shopPhone && (
                      <p className="flex items-center gap-2.5">
                        <Phone
                          className="h-4 w-4 shrink-0 text-amber-glow"
                          aria-hidden="true"
                        />
                        <a
                          href={`tel:${shopPhone}`}
                          className="focus-heritage rounded transition-colors hover:text-amber-glow"
                        >
                          {shopPhone}
                        </a>
                      </p>
                    )}

                    {shopEmail && (
                      <p className="flex items-center gap-2.5">
                        <Mail
                          className="h-4 w-4 shrink-0 text-amber-glow"
                          aria-hidden="true"
                        />
                        <a
                          href={`mailto:${shopEmail}`}
                          className="focus-heritage rounded break-all transition-colors hover:text-amber-glow"
                        >
                          {shopEmail}
                        </a>
                      </p>
                    )}

                    {shopHours && (
                      <p className="flex items-start gap-2.5">
                        <Clock
                          className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
                          aria-hidden="true"
                        />
                        <span>{shopHours}</span>
                      </p>
                    )}
                  </>
                ) : (
                  <p className="flex items-start gap-2.5 rounded-xl border border-warm-cream/15 bg-warm-cream/8 px-3 py-2.5 text-xs leading-relaxed text-warm-cream/85">
                    <Clock
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-glow"
                      aria-hidden="true"
                    />
                    <span>Contact &amp; hours updated upon owner confirmation</span>
                  </p>
                )}
              </div>
            </div>

            {/* Store Policies */}
            <div className="border-t border-warm-cream/15 pt-4">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-amber-glow">
                Store Policies
              </p>
              <ul className="space-y-2">
                {Object.values(POLICY_MODAL_CONTENT).map((policy) => (
                  <li key={policy.key}>
                    <button
                      type="button"
                      onClick={() => openPolicyModal(policy.key)}
                      className="focus-heritage inline-flex cursor-pointer items-center gap-1.5 rounded text-left text-sm text-warm-cream/85 transition-colors hover:text-amber-glow"
                    >
                      <ChevronRight
                        className="h-3.5 w-3.5 text-amber-glow/75"
                        aria-hidden="true"
                      />
                      <span>{policy.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Container>

      {/* Bottom Copyright & Fulfillment Strip */}
      <div className="border-t border-amber-glow/20 bg-walnut-brown-dark/85">
        <Container className="py-4">
          <div className="flex flex-col items-center justify-between gap-2.5 text-center text-xs text-warm-cream/80 md:flex-row md:text-left">
            <p>
              &copy; {currentYear} {BRAND_NAME}. All rights reserved.
            </p>

            <p className="font-medium text-warm-cream/90">
              Home Delivery in Serviceable Chunar Areas &bull; Zero-Fee Store
              Pickup
            </p>

            <Link
              to={ADMIN_ROUTES.LOGIN}
              className="focus-heritage rounded px-2 py-1 text-warm-cream/75 transition-colors hover:text-amber-glow"
            >
              Store Admin
            </Link>
          </div>
        </Container>
      </div>

      {/* Policy & Pre-Launch Disclosure Modal */}
      <Modal
        isOpen={Boolean(activeDialog)}
        onClose={() => setActiveDialog(null)}
        title={activeDialog?.title}
        subtitle={activeDialog?.subtitle}
        size="md"
        footer={
          <SecondaryButton
            variant="cream"
            size="sm"
            onClick={() => setActiveDialog(null)}
          >
            Close
          </SecondaryButton>
        }
      >
        {activeDialog && (
          <div className="space-y-3 text-sm leading-relaxed text-walnut-brown/90">
            {DialogIcon && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-sage-green/35 bg-sage-surface/35 px-3 py-2 text-xs font-medium text-walnut-brown">
                <DialogIcon
                  className="h-4 w-4 shrink-0 text-sage-green"
                  aria-hidden="true"
                />
                <span>Ramesh Sweet Shop • Official Store Notice</span>
              </div>
            )}
            {activeDialog.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        )}
      </Modal>
    </footer>
  );
}

export default Footer;
