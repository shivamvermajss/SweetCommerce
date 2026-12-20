import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ClipboardList,
  Home,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  PackageSearch,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import BrandLogo from '../common/BrandLogo.jsx';

function getUserInitials(name = '') {
  const parts = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return 'U';
  }
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

const MOBILE_NAV_LINKS = [
  {
    to: CUSTOMER_ROUTES.HOME,
    label: 'Home',
    icon: Home,
    end: true,
  },
  {
    to: CUSTOMER_ROUTES.SHOP,
    label: 'Our Sweets',
    icon: Sparkles,
  },
  {
    to: CUSTOMER_ROUTES.TRACK_ORDER,
    label: 'Track Order',
    icon: PackageSearch,
  },
  {
    to: CUSTOMER_ROUTES.ABOUT,
    label: 'About Us',
    icon: Info,
  },
  {
    to: CUSTOMER_ROUTES.CONTACT,
    label: 'Contact Us',
    icon: Phone,
  },
];

export function MobileNavbar({
  cartCount = 0,
  onOpenCart,
  currentUser,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: authUser, isAuthenticated, logout } = useAuth();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const inlineSearchInputRef = useRef(null);

  const resolvedUser =
    currentUser !== undefined
      ? currentUser
      : isAuthenticated
        ? authUser
        : null;
  const isSignedIn = Boolean(resolvedUser);
  const displayName = resolvedUser?.fullName || resolvedUser?.name || '';
  const initials = getUserInitials(displayName);

  const normalizedCount = Math.max(0, Number(cartCount) || 0);
  const badgeCountText = normalizedCount > 99 ? '99+' : String(normalizedCount);

  const closeDrawer = () => setIsDrawerOpen(false);

  const handleSignOut = () => {
    closeDrawer();
    logout();
    navigate(CUSTOMER_ROUTES.HOME);
  };

  // Close transient overlays on navigation
  useEffect(() => {
    setIsDrawerOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname, location.search]);

  // Lock body scrolling while the slide-out drawer is open
  useEffect(() => {
    if (!isDrawerOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isDrawerOpen]);

  // Close drawer or expandable search on Escape
  useEffect(() => {
    if (!isDrawerOpen && !isSearchOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') {
        return;
      }

      if (isDrawerOpen) {
        setIsDrawerOpen(false);
      } else if (isSearchOpen) {
        setIsSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, isSearchOpen]);

  // Focus inline search field when expanded
  useEffect(() => {
    if (isSearchOpen && inlineSearchInputRef.current) {
      inlineSearchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery) {
      navigate(
        `${CUSTOMER_ROUTES.SHOP}?q=${encodeURIComponent(trimmedQuery)}`
      );
    } else {
      navigate(CUSTOMER_ROUTES.SHOP);
    }
    setIsDrawerOpen(false);
    setIsSearchOpen(false);
  };

  const cartTriggerClasses =
    'focus-heritage relative inline-flex h-10 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-walnut-brown px-3 text-pure-white shadow-xs transition-colors duration-150 hover:bg-forest-moss-hover';

  const cartTriggerInner = (
    <>
      <ShoppingBag className="h-4 w-4 text-pure-white" aria-hidden="true" />
      <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-amber-glow px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums text-walnut-brown">
        {badgeCountText}
      </span>
    </>
  );

  return (
    <>
      {/* Top Sticky Mobile Header Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-walnut-brown/12 bg-pure-white/95 shadow-[0_4px_20px_-8px_rgba(47,59,36,0.10)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex h-16 w-full items-center justify-between gap-2 px-3 sm:px-6">
          {/* Left: Drawer Trigger + Compact Brand Crest */}
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-navigation-drawer"
              className="focus-heritage inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-walnut-brown/15 bg-warm-cream/60 text-walnut-brown transition-colors hover:border-sage-green hover:bg-warm-cream"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <BrandLogo
                size="sm"
                variant="dark"
                showTagline={false}
                to={CUSTOMER_ROUTES.HOME}
              />
            </div>
          </div>

          {/* Right: Account Shortcut + Inline Search Toggle + Cart Button */}
          <div className="flex shrink-0 items-center gap-2">
            {!isSignedIn ? (
              <Link
                to={CUSTOMER_ROUTES.LOGIN}
                aria-label="Sign in to your account"
                className="focus-heritage inline-flex h-11 w-11 items-center justify-center rounded-xl border border-walnut-brown/15 bg-pure-white text-walnut-brown transition-colors duration-150 hover:border-sage-green hover:text-sage-green"
              >
                <User className="h-5 w-5" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                to={CUSTOMER_ROUTES.ACCOUNT}
                aria-label="My Account"
                className="focus-heritage inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sage-green/50 bg-sage-surface/65 text-xs font-bold text-walnut-brown transition-colors duration-150 hover:border-sage-green"
              >
                {initials}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-label={
                isSearchOpen ? 'Close search bar' : 'Open search bar'
              }
              aria-expanded={isSearchOpen}
              aria-controls="mobile-inline-search"
              className={`focus-heritage inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-colors duration-150 ${
                isSearchOpen
                  ? 'border-sage-green bg-sage-surface/40 text-walnut-brown'
                  : 'border-walnut-brown/15 bg-pure-white text-walnut-brown hover:border-sage-green hover:text-sage-green'
              }`}
            >
              {isSearchOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Search className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            {typeof onOpenCart === 'function' ? (
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Open shopping cart with ${normalizedCount} items`}
                className={cartTriggerClasses}
              >
                {cartTriggerInner}
              </button>
            ) : (
              <Link
                to={CUSTOMER_ROUTES.CART}
                aria-label={`View shopping cart with ${normalizedCount} items`}
                className={cartTriggerClasses}
              >
                {cartTriggerInner}
              </Link>
            )}
          </div>
        </div>

        {/* Expandable Inline Search Bar */}
        <AnimatePresence initial={false}>
          {isSearchOpen && (
            <motion.div
              id="mobile-inline-search"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="overflow-hidden border-t border-walnut-brown/10 bg-warm-cream/65"
            >
              <form
                role="search"
                onSubmit={handleSearchSubmit}
                className="mx-auto flex items-center gap-2 px-3 py-2.5 sm:px-6"
              >
                <div className="relative flex h-11 flex-1 items-center rounded-xl border border-walnut-brown/20 bg-pure-white focus-within:border-sage-green focus-within:ring-2 focus-within:ring-sage-green/35">
                  <Search
                    className="pointer-events-none ml-3.5 h-4 w-4 shrink-0 text-walnut-brown/55"
                    aria-hidden="true"
                  />
                  <input
                    ref={inlineSearchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search sweets, namkeen..."
                    aria-label="Search sweets and namkeen"
                    className="h-full w-full bg-transparent px-3 text-sm text-walnut-brown placeholder:text-walnut-brown/50 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="focus-heritage inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-walnut-brown px-4 text-sm font-semibold text-pure-white transition-colors hover:bg-forest-moss-hover"
                >
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Slide-Out Mobile Navigation Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeDrawer}
              aria-hidden="true"
              className="fixed inset-0 bg-walnut-brown/50 backdrop-blur-xs"
            />

            {/* Drawer Panel */}
            <motion.aside
              id="mobile-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="relative z-10 flex h-full w-[min(86vw,340px)] flex-col bg-pure-white shadow-[0_24px_60px_-12px_rgba(47,59,36,0.35)]"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-3 border-b border-walnut-brown/12 bg-warm-cream/45 px-4 py-3.5">
                <div onClick={closeDrawer}>
                  <BrandLogo
                    size="sm"
                    variant="dark"
                    showTagline
                    to={CUSTOMER_ROUTES.HOME}
                  />
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close navigation menu"
                  className="focus-heritage inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-walnut-brown/15 bg-pure-white text-walnut-brown transition-colors hover:border-sage-green hover:text-sage-green"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Drawer Body */}
              <div className="flex-1 overflow-y-auto px-4 py-4">
                {/* Inline Search Form inside Drawer */}
                <form
                  role="search"
                  onSubmit={handleSearchSubmit}
                  className="mb-5 flex items-center gap-2"
                >
                  <div className="relative flex h-11 flex-1 items-center rounded-xl border border-walnut-brown/20 bg-warm-cream/40 focus-within:border-sage-green focus-within:bg-pure-white focus-within:ring-2 focus-within:ring-sage-green/35">
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search sweets, namkeen..."
                      aria-label="Search sweets and namkeen in menu"
                      className="h-full w-full bg-transparent pl-3.5 pr-10 text-sm text-walnut-brown placeholder:text-walnut-brown/50 focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Submit menu search"
                      className="focus-heritage absolute right-1.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-walnut-brown/75 transition-colors hover:bg-warm-cream hover:text-sage-green"
                    >
                      <Search className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>

                {/* Primary Navigation Links */}
                <nav aria-label="Mobile primary navigation">
                  <p className="eyebrow-label mb-2 px-2 text-walnut-brown/60">
                    Explore Storefront
                  </p>
                  <ul className="space-y-1">
                    {MOBILE_NAV_LINKS.map((item) => {
                      const IconComponent = item.icon;
                      return (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            end={item.end}
                            onClick={closeDrawer}
                            className={({ isActive }) =>
                              `focus-heritage flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors duration-150 ${
                                isActive
                                  ? 'border-l-4 border-sage-green bg-sage-surface/40 font-semibold text-walnut-brown'
                                  : 'font-medium text-walnut-brown/85 hover:bg-sage-surface/25 hover:text-walnut-brown'
                              }`
                            }
                          >
                            <IconComponent
                              className="h-4 w-4 shrink-0 text-sage-green"
                              aria-hidden="true"
                            />
                            <span>{item.label}</span>
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                {/* Divider */}
                <div className="my-5 border-t border-walnut-brown/12" />

                {/* Customer Account Section */}
                <div>
                  <p className="eyebrow-label mb-2.5 px-2 text-walnut-brown/60">
                    Customer Account
                  </p>

                  {isSignedIn ? (
                    <div className="mb-3 rounded-xl border border-sage-green/35 bg-sage-green/10 p-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-surface text-xs font-bold text-walnut-brown">
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-walnut-brown">
                            {displayName || 'Customer'}
                          </p>
                          {(resolvedUser.phone || resolvedUser.email) && (
                            <p className="truncate text-xs text-walnut-brown/70">
                              {resolvedUser.phone || resolvedUser.email}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <ul className="space-y-1">
                    {!isSignedIn ? (
                      <>
                        <li>
                          <Link
                            to={CUSTOMER_ROUTES.LOGIN}
                            onClick={closeDrawer}
                            className="focus-heritage flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-walnut-brown transition-colors hover:bg-sage-surface/30 hover:text-walnut-brown"
                          >
                            <LogIn
                              className="h-4 w-4 shrink-0 text-walnut-brown/75"
                              aria-hidden="true"
                            />
                            <span>Sign In</span>
                          </Link>
                        </li>
                        <li>
                          <Link
                            to={CUSTOMER_ROUTES.REGISTER}
                            onClick={closeDrawer}
                            className="focus-heritage flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-walnut-brown transition-colors hover:bg-sage-surface/30 hover:text-walnut-brown"
                          >
                            <UserPlus
                              className="h-4 w-4 shrink-0 text-walnut-brown/75"
                              aria-hidden="true"
                            />
                            <span>Create Account</span>
                          </Link>
                        </li>
                      </>
                    ) : (
                      <>
                        <li>
                          <Link
                            to={CUSTOMER_ROUTES.ACCOUNT}
                            onClick={closeDrawer}
                            className="focus-heritage flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-walnut-brown transition-colors hover:bg-sage-surface/30 hover:text-walnut-brown"
                          >
                            <User
                              className="h-4 w-4 shrink-0 text-sage-green"
                              aria-hidden="true"
                            />
                            <span>My Account</span>
                          </Link>
                        </li>
                        <li>
                          <Link
                            to={CUSTOMER_ROUTES.MY_ORDERS}
                            onClick={closeDrawer}
                            className="focus-heritage flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-walnut-brown transition-colors hover:bg-sage-surface/30 hover:text-walnut-brown"
                          >
                            <ClipboardList
                              className="h-4 w-4 shrink-0 text-sage-green"
                              aria-hidden="true"
                            />
                            <span>My Orders</span>
                          </Link>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="focus-heritage flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-orange-red transition-colors hover:bg-orange-red/10"
                          >
                            <LogOut
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Sign Out</span>
                          </button>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              </div>

              {/* Drawer Footer Strip */}
              <div className="border-t border-walnut-brown/15 bg-walnut-brown px-4 py-3.5 text-xs text-warm-cream">
                <p className="flex items-start gap-2 leading-relaxed text-warm-cream/95">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-glow"
                    aria-hidden="true"
                  />
                  <span>Near Chunar Tehsil / Kachari, Chunar, Mirzapur</span>
                </p>
                <p className="mt-1.5 flex items-center gap-2 text-warm-cream/85">
                  <Truck
                    className="h-3.5 w-3.5 shrink-0 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>Home Delivery &amp; Store Pickup</span>
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default MobileNavbar;
