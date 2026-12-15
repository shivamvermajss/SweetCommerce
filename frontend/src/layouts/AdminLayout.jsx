import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Boxes,
  FolderTree,
  LayoutDashboard,
  LogIn,
  Package,
  Settings,
  ShoppingCart,
  Tag,
  Users,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo.jsx';
import { ADMIN_ROUTES, CUSTOMER_ROUTES } from '../routes/routePaths.js';

const ADMIN_NAV_LINKS = [
  { to: ADMIN_ROUTES.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { to: ADMIN_ROUTES.PRODUCTS, label: 'Products', icon: Package },
  { to: ADMIN_ROUTES.CATEGORIES, label: 'Categories', icon: FolderTree },
  { to: ADMIN_ROUTES.ORDERS, label: 'Orders', icon: ShoppingCart },
  { to: ADMIN_ROUTES.CUSTOMERS, label: 'Customers', icon: Users },
  { to: ADMIN_ROUTES.INVENTORY, label: 'Inventory', icon: Boxes },
  { to: ADMIN_ROUTES.OFFERS, label: 'Offers', icon: Tag },
  { to: ADMIN_ROUTES.DELIVERY_SETTINGS, label: 'Delivery Settings', icon: Settings },
];

/**
 * Protected admin portal layout shell with sidebar and top operational bar.
 * Supports both direct children and React Router <Outlet /> nesting.
 */
function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-warm-cream text-walnut-brown font-sans">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-walnut-brown/15 bg-walnut-brown text-warm-cream md:flex">
        <div className="flex flex-col justify-center border-b border-warm-cream/15 px-5 py-4">
          <BrandLogo
            size="sm"
            variant="light"
            showTagline={false}
            to={ADMIN_ROUTES.DASHBOARD}
          />
          <span className="mt-1.5 pl-11.5 text-[10px] font-semibold uppercase tracking-widest text-amber-glow">
            Admin Portal
          </span>
        </div>

        <nav aria-label="Admin sidebar navigation" className="flex-1 space-y-1 p-4">
          {ADMIN_NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-amber-glow text-pure-white'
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

        <div className="border-t border-warm-cream/15 p-4">
          <Link
            to={ADMIN_ROUTES.LOGIN}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-warm-cream/85 transition-colors hover:bg-warm-cream/10 hover:text-pure-white"
          >
            <LogIn className="h-3.5 w-3.5 text-amber-glow" aria-hidden="true" />
            <span>Admin Login</span>
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-walnut-brown/15 bg-pure-white px-4 sm:px-6">
          <h1 className="font-display text-lg font-bold text-walnut-brown">
            Store Management
          </h1>

          <div className="flex items-center gap-4">
            <Link
              to={ADMIN_ROUTES.LOGIN}
              className="text-xs font-medium text-walnut-brown/80 transition-colors hover:text-amber-glow md:hidden"
            >
              Login
            </Link>
            <Link
              to={CUSTOMER_ROUTES.HOME}
              className="text-xs font-semibold text-amber-glow transition-colors hover:text-walnut-brown"
            >
              View Storefront
            </Link>
          </div>
        </header>

        <nav
          aria-label="Mobile admin navigation"
          className="flex gap-2 overflow-x-auto border-b border-walnut-brown/10 bg-pure-white/75 px-4 py-2 md:hidden"
        >
          {ADMIN_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-walnut-brown text-pure-white'
                    : 'bg-warm-cream text-walnut-brown'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 p-4 sm:p-6">
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
