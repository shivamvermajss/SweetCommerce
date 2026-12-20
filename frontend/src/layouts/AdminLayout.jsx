import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Boxes,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo.jsx';
import Badge from '../components/common/Badge.jsx';
import { ADMIN_ROUTES, CUSTOMER_ROUTES } from '../routes/routePaths.js';

export const ADMIN_NAV_LINKS = [
  { to: ADMIN_ROUTES.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { to: ADMIN_ROUTES.PRODUCTS, label: 'Products', icon: Package },
  { to: ADMIN_ROUTES.CATEGORIES, label: 'Categories', icon: FolderTree },
  { to: ADMIN_ROUTES.ORDERS, label: 'Orders', icon: ShoppingCart },
  { to: ADMIN_ROUTES.CUSTOMERS, label: 'Customers', icon: Users },
  { to: ADMIN_ROUTES.INVENTORY, label: 'Inventory', icon: Boxes },
  { to: ADMIN_ROUTES.OFFERS, label: 'Offers', icon: Tag },
  {
    to: ADMIN_ROUTES.DELIVERY_SETTINGS,
    label: 'Delivery Settings',
    icon: Settings,
  },
];

function resolveAdminSectionTitle(pathname = '') {
  const matched = ADMIN_NAV_LINKS.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
  return matched ? matched.label : 'Owner Console';
}

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-walnut-brown text-warm-cream">
      {/* Brand Crest + Console Subtitle */}
      <div className="flex flex-col justify-center border-b border-warm-cream/15 px-5 py-4">
        <BrandLogo
          size="sm"
          variant="light"
          showTagline={false}
          to={ADMIN_ROUTES.DASHBOARD}
        />
        <span className="mt-1.5 pl-11 text-[10px] font-semibold uppercase tracking-widest text-amber-glow">
          Owner Console
        </span>
      </div>

      {/* Primary Admin Navigation */}
      <nav
        aria-label="Admin sidebar navigation"
        className="flex-1 space-y-1 overflow-y-auto p-3.5"
      >
        {ADMIN_NAV_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `focus-heritage flex min-h-10 items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-amber-glow font-semibold text-walnut-brown shadow-2xs'
                    : 'text-warm-cream/90 hover:bg-warm-cream/10 hover:text-pure-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Store & Sign Out Links */}
      <div className="space-y-1 border-t border-warm-cream/15 p-3.5">
        <Link
          to={CUSTOMER_ROUTES.HOME}
          onClick={onNavigate}
          className="focus-heritage flex min-h-10 items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-warm-cream/90 transition-colors hover:bg-warm-cream/10 hover:text-pure-white"
        >
          <ExternalLink
            className="h-4 w-4 shrink-0 text-amber-glow"
            aria-hidden="true"
          />
          <span>View Live Store</span>
        </Link>

        <Link
          to={ADMIN_ROUTES.LOGIN}
          onClick={onNavigate}
          className="focus-heritage flex min-h-10 items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-warm-cream/85 transition-colors hover:bg-warm-cream/10 hover:text-pure-white"
        >
          <LogOut
            className="h-4 w-4 shrink-0 text-amber-glow"
            aria-hidden="true"
          />
          <span>Sign Out</span>
        </Link>
      </div>
    </div>
  );
}

/**
 * Responsive Admin Dashboard layout shell with Forest Moss sidebar,
 * collapsible mobile navigation drawer, and sticky top operational header.
 */
export function AdminLayout({ children }) {
  const location = useLocation();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const currentSectionTitle = resolveAdminSectionTitle(location.pathname);

  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileSidebarOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileSidebarOpen]);

  return (
    <div className="flex min-h-screen bg-warm-cream font-sans text-walnut-brown">
      {/* Persistent Desktop Sidebar (>= lg) */}
      <aside className="hidden w-64 shrink-0 border-r border-walnut-brown/15 lg:sticky lg:top-0 lg:block lg:h-screen">
        <SidebarContent />
      </aside>

      {/* Collapsible Mobile / Tablet Sidebar Drawer (< lg) */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 bg-walnut-brown/50 backdrop-blur-xs"
            />

            <motion.aside
              id="admin-mobile-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Admin navigation menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-label="Close admin menu"
                className="focus-heritage absolute top-4 right-3 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-warm-cream/85 hover:bg-warm-cream/10 hover:text-pure-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <SidebarContent onNavigate={() => setIsMobileSidebarOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-walnut-brown/12 bg-pure-white/95 px-4 shadow-[0_2px_12px_-6px_rgba(47,59,36,0.12)] backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open admin navigation menu"
              aria-expanded={isMobileSidebarOpen}
              aria-controls="admin-mobile-sidebar"
              className="focus-heritage inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-walnut-brown/15 bg-warm-cream/70 text-walnut-brown transition-colors hover:border-sage-green lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <p className="hidden text-[11px] font-semibold uppercase tracking-wider text-sage-green sm:block">
                Owner Console
              </p>
              <h1 className="truncate font-display text-lg font-bold text-walnut-brown">
                {currentSectionTitle}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <Badge variant="amber" size="sm">
              UI Preview Mode
            </Badge>

            <div className="hidden items-center gap-2 rounded-xl border border-walnut-brown/15 bg-warm-cream/75 px-3 py-1.5 text-xs font-semibold text-walnut-brown sm:inline-flex">
              <ShieldCheck
                className="h-4 w-4 text-sage-green"
                aria-hidden="true"
              />
              <span>Shop Owner</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
