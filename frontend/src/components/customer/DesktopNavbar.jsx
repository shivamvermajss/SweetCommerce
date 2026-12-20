import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ClipboardList,
  LogOut,
  MapPin,
  PackageSearch,
  Search,
  ShoppingBag,
  Truck,
  User,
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

const DESKTOP_NAV_LINKS = [
  { to: CUSTOMER_ROUTES.HOME, label: 'Home', end: true },
  { to: CUSTOMER_ROUTES.SHOP, label: 'Our Sweets' },
  { to: CUSTOMER_ROUTES.ABOUT, label: 'About' },
  { to: CUSTOMER_ROUTES.CONTACT, label: 'Contact' },
];

export function DesktopNavbar({
  cartCount = 0,
  onOpenCart,
  currentUser,
}) {
  const navigate = useNavigate();
  const { user: authUser, isAuthenticated, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);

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
  const accountLabel = displayName
    ? displayName.trim().split(/\s+/)[0]
    : 'Account';

  const handleSignOut = () => {
    setIsAccountMenuOpen(false);
    logout();
    navigate(CUSTOMER_ROUTES.HOME);
  };

  useEffect(() => {
    if (!isAccountMenuOpen) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setIsAccountMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isAccountMenuOpen]);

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
  };

  const cartButtonClasses =
    'focus-heritage relative inline-flex h-10 items-center gap-2 rounded-full bg-walnut-brown px-4 text-sm font-semibold text-pure-white shadow-xs transition-colors duration-150 hover:bg-forest-moss-hover cursor-pointer';

  const cartInner = (
    <>
      <ShoppingBag className="h-4 w-4 text-pure-white" aria-hidden="true" />
      <span>Cart</span>
      <span className="inline-flex min-w-[1.35rem] items-center justify-center rounded-full bg-amber-glow px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-walnut-brown">
        {badgeCountText}
      </span>
    </>
  );

  return (
    <header className="sticky top-0 z-40 hidden w-full lg:block">
      {/* Subtle Heritage Utility Strip */}
      <div className="bg-walnut-brown text-warm-cream">
        <div className="mx-auto flex h-9 w-full max-w-7xl items-center justify-between gap-4 px-4 text-xs sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-1.5 text-warm-cream/90">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-amber-glow"
              aria-hidden="true"
            />
            <span>Near Chunar Tehsil / Kachari, Chunar, Mirzapur</span>
          </p>

          <div className="flex items-center gap-5">
            <p className="inline-flex items-center gap-1.5 text-warm-cream/90">
              <Truck
                className="h-3.5 w-3.5 shrink-0 text-sage-green"
                aria-hidden="true"
              />
              <span>Home Delivery &amp; Store Pickup Available</span>
            </p>

            <span className="h-3.5 w-px bg-warm-cream/25" aria-hidden="true" />

            <Link
              to={CUSTOMER_ROUTES.TRACK_ORDER}
              className="focus-heritage inline-flex items-center gap-1.5 rounded font-medium text-warm-cream transition-colors hover:text-amber-glow"
            >
              <PackageSearch className="h-3.5 w-3.5 text-amber-glow" aria-hidden="true" />
              <span>Track Order</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Desktop Header Bar */}
      <div className="border-b border-walnut-brown/12 bg-pure-white/95 shadow-[0_4px_20px_-8px_rgba(47,59,36,0.10)] backdrop-blur-md">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand Crest */}
          <div className="shrink-0">
            <BrandLogo
              size="md"
              variant="dark"
              showTagline
              to={CUSTOMER_ROUTES.HOME}
            />
          </div>

          {/* Center: Primary Navigation */}
          <nav
            aria-label="Desktop primary navigation"
            className="flex items-center gap-6 xl:gap-8"
          >
            {DESKTOP_NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `focus-heritage relative py-2 font-sans text-sm transition-colors duration-150 ${
                    isActive
                      ? 'font-semibold text-walnut-brown after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-sage-green'
                      : 'font-medium text-walnut-brown/80 hover:text-sage-green'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search, Account Menu & Cart */}
          <div className="flex items-center gap-3">
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="relative flex h-10 w-56 items-center rounded-xl border border-walnut-brown/20 bg-warm-cream/45 transition-colors focus-within:border-sage-green focus-within:bg-pure-white focus-within:ring-2 focus-within:ring-sage-green/35 xl:w-64"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search sweets, namkeen..."
                aria-label="Search sweets and namkeen"
                className="h-full w-full bg-transparent pl-3.5 pr-10 text-sm text-walnut-brown placeholder:text-walnut-brown/50 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="focus-heritage absolute right-1.5 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-walnut-brown/75 transition-colors hover:bg-warm-cream hover:text-sage-green"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {/* Account Action / Dropdown */}
            {!isSignedIn ? (
              <Link
                to={CUSTOMER_ROUTES.LOGIN}
                aria-label="Sign in to your account"
                className="focus-heritage inline-flex h-10 items-center gap-1.5 rounded-xl border border-walnut-brown/20 bg-pure-white px-3 text-sm font-medium text-walnut-brown transition-colors duration-150 hover:border-sage-green hover:text-sage-green"
              >
                <User className="h-4 w-4 text-walnut-brown/80" aria-hidden="true" />
                <span>Account</span>
              </Link>
            ) : (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                  aria-expanded={isAccountMenuOpen}
                  aria-haspopup="menu"
                  className="focus-heritage inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-sage-green/45 bg-pure-white px-2.5 text-sm font-medium text-walnut-brown transition-colors duration-150 hover:border-sage-green hover:text-sage-green"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sage-surface text-[11px] font-bold text-walnut-brown">
                    {initials}
                  </span>
                  <span>{accountLabel}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isAccountMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isAccountMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-walnut-brown/12 bg-pure-white py-1.5 shadow-[0_12px_30px_-8px_rgba(47,59,36,0.18)]"
                  >
                    <div className="border-b border-walnut-brown/10 px-4 py-2.5">
                      <p className="truncate text-sm font-semibold text-walnut-brown">
                        {displayName || 'Customer'}
                      </p>
                      {(resolvedUser.email || resolvedUser.phone) && (
                        <p className="truncate text-xs text-walnut-brown/70">
                          {resolvedUser.email || resolvedUser.phone}
                        </p>
                      )}
                    </div>

                    <Link
                      to={CUSTOMER_ROUTES.ACCOUNT}
                      role="menuitem"
                      onClick={() => setIsAccountMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-walnut-brown transition-colors hover:bg-sage-surface/35"
                    >
                      <User className="h-4 w-4 text-sage-green" aria-hidden="true" />
                      <span>My Account</span>
                    </Link>

                    <Link
                      to={CUSTOMER_ROUTES.MY_ORDERS}
                      role="menuitem"
                      onClick={() => setIsAccountMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-walnut-brown transition-colors hover:bg-sage-surface/35"
                    >
                      <ClipboardList className="h-4 w-4 text-sage-green" aria-hidden="true" />
                      <span>My Orders</span>
                    </Link>

                    <div className="my-1 border-t border-walnut-brown/10" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-left text-sm font-medium text-orange-red transition-colors hover:bg-orange-red/10"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Cart Button */}
            {typeof onOpenCart === 'function' ? (
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Open shopping cart with ${normalizedCount} items`}
                className={cartButtonClasses}
              >
                {cartInner}
              </button>
            ) : (
              <Link
                to={CUSTOMER_ROUTES.CART}
                aria-label={`View shopping cart with ${normalizedCount} items`}
                className={cartButtonClasses}
              >
                {cartInner}
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default DesktopNavbar;
