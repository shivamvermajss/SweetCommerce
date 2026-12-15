import { Outlet } from 'react-router-dom';
import {
  DesktopNavbar,
  Footer,
  MobileNavbar,
} from '../components/index.js';
import { useCart } from '../hooks/useCart.js';

/**
 * Primary storefront shell wrapping all customer-facing routes.
 * Integrates responsive DesktopNavbar / MobileNavbar, skip-to-content accessibility,
 * main content outlet, and the heritage Footer.
 */
export function CustomerLayout({
  children,
  cartCount,
  onOpenCart,
  currentUser = null,
  categories,
  businessSettings = null,
}) {
  const { totalItemsCount } = useCart();
  const resolvedCartCount =
    cartCount !== undefined ? cartCount : totalItemsCount;
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-warm-cream font-sans text-walnut-brown">
      {/* Accessible Keyboard Skip Link */}
      <a
        href="#main-content"
        className="focus-heritage sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-walnut-brown focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-warm-cream focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Breakpoint-paired Navigation Bars (< 1024px Mobile, >= 1024px Desktop) */}
      <DesktopNavbar
        cartCount={resolvedCartCount}
        onOpenCart={onOpenCart}
        currentUser={currentUser}
      />
      <MobileNavbar
        cartCount={resolvedCartCount}
        onOpenCart={onOpenCart}
        currentUser={currentUser}
      />

      {/* Primary Page Outlet */}
      <main
        id="main-content"
        tabIndex={-1}
        className="w-full flex-1 overflow-x-clip focus:outline-none"
      >
        {children ?? <Outlet />}
      </main>

      {/* Multi-Column Heritage Footer */}
      <Footer
        categories={categories}
        businessSettings={businessSettings}
      />
    </div>
  );
}

export default CustomerLayout;
