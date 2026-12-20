import { AnimatePresence } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import { LOCATION_SUMMARY } from '../../utils/brandConfig.js';
import BrandLogo from '../common/BrandLogo.jsx';
import Container from '../common/Container.jsx';
import ToastNotification from '../common/ToastNotification.jsx';

/**
 * Accessible eye show/hide toggle shared across password inputs in auth pages.
 */
export function PasswordVisibilityToggle({
  isVisible,
  onToggle,
  fieldLabel = 'password',
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isVisible ? `Hide ${fieldLabel}` : `Show ${fieldLabel}`}
      aria-pressed={isVisible}
      className="focus-heritage inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-walnut-brown/65 transition-colors hover:bg-warm-cream hover:text-walnut-brown"
    >
      {isVisible ? (
        <EyeOff className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Eye className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

/**
 * Shared 2-column Organic Matcha Heritage auth layout used by /register and /login.
 * Displays the #C9D6A3 heritage benefits panel on desktop alongside a clean
 * #FFFFFF form surface on #F4F1E8 canvas.
 */
export function AuthCardLayout({
  benefitsAriaLabel = 'Customer account benefits',
  quoteTagline,
  sideDescription,
  benefits = [],
  eyebrow,
  title,
  subtitle,
  children,
  footerLink,
  toast,
  onDismissToast,
}) {
  return (
    <div className="w-full bg-warm-cream py-8 sm:py-12 lg:py-16">
      <Container>
        <div className="surface-card mx-auto grid max-w-5xl grid-cols-1 overflow-hidden lg:grid-cols-12">
          {/* Left Decorative Organic Matcha Panel (Desktop >= 1024px) */}
          <aside
            aria-label={benefitsAriaLabel}
            className="relative hidden flex-col justify-between overflow-hidden border-r border-walnut-brown/12 bg-sage-surface p-8 text-walnut-brown lg:col-span-5 lg:flex xl:p-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-amber-glow/35 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-14 h-48 w-48 rounded-full bg-sage-green/25 blur-2xl"
            />

            <div className="relative z-10">
              <BrandLogo
                size="md"
                variant="dark"
                showTagline
                to={CUSTOMER_ROUTES.HOME}
              />

              {quoteTagline && (
                <p className="mt-7 font-display text-2xl font-semibold italic leading-snug text-walnut-brown">
                  &ldquo;{quoteTagline}&rdquo;
                </p>
              )}

              {sideDescription && (
                <p className="mt-3 text-sm leading-relaxed text-walnut-brown/85">
                  {sideDescription}
                </p>
              )}

              {Array.isArray(benefits) && benefits.length > 0 && (
                <ul className="mt-7 space-y-3.5">
                  {benefits.map((benefit) => {
                    const IconComponent = benefit.icon;
                    return (
                      <li
                        key={benefit.key || benefit.title}
                        className="flex items-start gap-3.5 rounded-2xl border border-walnut-brown/12 bg-pure-white/85 p-3.5 shadow-2xs backdrop-blur-xs"
                      >
                        {IconComponent && (
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-glow/35 text-walnut-brown">
                            <IconComponent className="h-4 w-4" aria-hidden="true" />
                          </span>
                        )}
                        <div>
                          <p className="font-display text-sm font-semibold text-walnut-brown">
                            {benefit.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-walnut-brown/80">
                            {benefit.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <p className="relative z-10 mt-8 border-t border-walnut-brown/15 pt-4 text-xs font-medium text-walnut-brown/80">
              {LOCATION_SUMMARY}
            </p>
          </aside>

          {/* Right Form Panel */}
          <div className="bg-pure-white p-6 sm:p-8 lg:col-span-7 lg:p-10">
            <div className="mb-6">
              {eyebrow && (
                <p className="eyebrow-label text-sage-green">{eyebrow}</p>
              )}
              {title && (
                <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-walnut-brown sm:text-3xl">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-2 text-sm leading-relaxed text-walnut-brown/80">
                  {subtitle}
                </p>
              )}
            </div>

            {children}

            {footerLink && (
              <div className="mt-6 border-t border-walnut-brown/12 pt-5 text-center text-sm text-walnut-brown/80">
                {footerLink}
              </div>
            )}
          </div>
        </div>
      </Container>

      {/* Live Auth Feedback Toast */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm">
        <AnimatePresence>
          {toast && (
            <div className="pointer-events-auto">
              <ToastNotification
                key={toast.id}
                id={toast.id}
                type={toast.type}
                title={toast.title}
                message={toast.message}
                onClose={onDismissToast}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default AuthCardLayout;
