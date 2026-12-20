import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  FolderTree,
  Info,
  Package,
  Settings,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import {
  AdminStatCard,
  Badge,
  EmptyState,
} from '../../components/index.js';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';
import { LOCATION_SUMMARY } from '../../utils/brandConfig.js';
import {
  PLACEHOLDER_CATEGORIES,
  PLACEHOLDER_PRODUCTS,
} from '../../utils/placeholderCatalog.js';
import {
  getVariantLabel,
  getVariantStock,
  isVariantAvailable,
} from '../../utils/productPricing.js';

export const DEFAULT_LOW_STOCK_THRESHOLD = 15;

/**
 * Inspects catalog products and weight variants to produce accurate
 * out-of-stock first, then low-stock alerts without fabricating inventory numbers.
 */
export function collectCatalogStockAlerts(
  products = PLACEHOLDER_PRODUCTS,
  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
) {
  const safeProducts = Array.isArray(products) ? products : [];
  const alerts = [];

  for (const product of safeProducts) {
    if (!product || typeof product !== 'object') {
      continue;
    }

    const masterAvailable = product.isAvailable !== false;
    const variants = Array.isArray(product.weightVariants)
      ? product.weightVariants
      : [];

    if (!masterAvailable) {
      alerts.push({
        id: `${product._id || product.slug || product.name}::master`,
        productName: product.name,
        categoryName: product.categoryName || '',
        variantLabel: 'All variants',
        stock: 0,
        status: 'out_of_stock',
      });
      continue;
    }

    for (const variant of variants) {
      const label = getVariantLabel(variant) || 'Standard';
      const stock = getVariantStock(variant);
      const available = isVariantAvailable(variant, masterAvailable);

      if (!available || stock <= 0) {
        alerts.push({
          id: `${product._id || product.slug || product.name}::${label}`,
          productName: product.name,
          categoryName: product.categoryName || '',
          variantLabel: label,
          stock: 0,
          status: 'out_of_stock',
        });
      } else if (stock <= lowStockThreshold) {
        alerts.push({
          id: `${product._id || product.slug || product.name}::${label}`,
          productName: product.name,
          categoryName: product.categoryName || '',
          variantLabel: label,
          stock,
          status: 'low_stock',
        });
      }
    }
  }

  return alerts.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'out_of_stock' ? -1 : 1;
    }
    return a.stock - b.stock;
  });
}

const QUICK_ACTIONS = [
  {
    key: 'manage-products',
    title: 'Manage Products',
    description: 'Edit items & weights',
    to: ADMIN_ROUTES.PRODUCTS,
    icon: Package,
  },
  {
    key: 'manage-categories',
    title: 'Manage Categories',
    description: 'Organize sections',
    to: ADMIN_ROUTES.CATEGORIES,
    icon: FolderTree,
  },
  {
    key: 'update-inventory',
    title: 'Update Inventory',
    description: 'Batch stock toggles',
    to: ADMIN_ROUTES.INVENTORY,
    icon: Boxes,
  },
  {
    key: 'delivery-settings',
    title: 'Delivery Settings',
    description: 'PIN areas & fees',
    to: ADMIN_ROUTES.DELIVERY_SETTINGS,
    icon: Settings,
  },
];

/**
 * Admin Dashboard Overview Page (/admin/dashboard).
 * Displays live catalog KPIs from placeholder catalog data, empty live-orders queue,
 * Quick Actions shortcuts, and stock availability alerts.
 */
export function AdminDashboardPage({
  products = PLACEHOLDER_PRODUCTS,
  categories = PLACEHOLDER_CATEGORIES,
  recentOrders = [],
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Dashboard | Ramesh Sweet Shop Owner Console';

    return () => {
      document.title = previousTitle;
    };
  }, []);

  const safeProducts = Array.isArray(products) ? products : [];
  const safeCategories = Array.isArray(categories) ? categories : [];
  const safeOrders = Array.isArray(recentOrders) ? recentOrders : [];

  const stockAlerts = useMemo(
    () => collectCatalogStockAlerts(safeProducts),
    [safeProducts],
  );
  const outOfStockCount = stockAlerts.filter(
    (item) => item.status === 'out_of_stock',
  ).length;
  const previewStockAlerts = stockAlerts.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Shop Overview Header Card */}
      <section className="surface-card overflow-hidden border border-walnut-brown/12">
        <div className="bg-sage-surface/35 px-6 py-5 sm:px-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="eyebrow-label text-sage-green">
                {LOCATION_SUMMARY}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="heading-section text-walnut-brown">
                  Shop Overview
                </h2>
                <Badge variant="amber" size="sm">
                  UI Preview Mode
                </Badge>
              </div>
              <p className="body-default max-w-2xl text-walnut-brown/80">
                Monitor your storefront catalog, inventory health, and incoming
                orders across Home Delivery and Store Pickup.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2.5 border-t border-walnut-brown/12 bg-pure-white px-6 py-3 text-xs leading-relaxed text-walnut-brown/80 sm:px-7">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
            aria-hidden="true"
          />
          <span>
            Catalog metrics read from preview storefront data; live sales
            revenue and real-time customer orders connect in Phase 17.
          </span>
        </div>
      </section>

      {/* 4-Column KPI Summary Grid */}
      <section aria-label="Store key metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard
            title="Total Products"
            value={safeProducts.length}
            subtitle="Active & preview sweets in catalog"
            icon={Package}
            tone="sage"
            to={ADMIN_ROUTES.PRODUCTS}
            linkLabel="Manage Products"
          />

          <AdminStatCard
            title="Categories"
            value={safeCategories.length}
            subtitle="Storefront sweet & gift collections"
            icon={FolderTree}
            tone="amber"
            to={ADMIN_ROUTES.CATEGORIES}
            linkLabel="View Categories"
          />

          <AdminStatCard
            title="Out of Stock / Low Stock"
            value={stockAlerts.length}
            subtitle="Items or weight tiers needing attention"
            icon={AlertTriangle}
            tone="urgent"
            badgeLabel={
              outOfStockCount > 0 ? `${outOfStockCount} Unavailable` : null
            }
            badgeVariant="urgent"
            to={ADMIN_ROUTES.INVENTORY}
            linkLabel="Update Stock"
          />

          <AdminStatCard
            title="Live Orders / Revenue"
            value="—"
            subtitle="Live analytics sync connects in Phase 17"
            icon={TrendingUp}
            tone="walnut"
            badgeLabel="Pending Live API"
            badgeVariant="amber"
            to={ADMIN_ROUTES.ORDERS}
            linkLabel="Open Orders Queue"
          />
        </div>
      </section>

      {/* 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Recent Orders Queue */}
        <section
          aria-labelledby="dashboard-recent-orders-heading"
          className="surface-card p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-walnut-brown/12 pb-4">
            <div>
              <h2
                id="dashboard-recent-orders-heading"
                className="heading-card text-walnut-brown"
              >
                Recent Orders Queue
              </h2>
              <p className="mt-0.5 text-xs text-walnut-brown/75">
                Incoming Home Delivery &amp; Chunar Store Pickup requests
              </p>
            </div>

            <Link
              to={ADMIN_ROUTES.ORDERS}
              className="focus-heritage inline-flex items-center gap-1 rounded text-xs font-semibold text-sage-green transition-colors hover:text-walnut-brown"
            >
              <span>View All Orders</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6">
            {safeOrders.length === 0 ? (
              <EmptyState
                icon={ShoppingCart}
                title="No live orders connected yet"
                description="Real customer orders will appear here automatically once backend checkout and admin analytics APIs connect in Phases 14 & 17."
                actionLabel="View Orders Queue"
                onAction={() => navigate(ADMIN_ROUTES.ORDERS)}
                className="border-dashed border-walnut-brown/20 bg-warm-cream/40 shadow-none"
              />
            ) : (
              <ul className="divide-y divide-walnut-brown/10">
                {safeOrders.slice(0, 5).map((order) => (
                  <li
                    key={order.id || order.orderNumber}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <span className="font-semibold text-walnut-brown">
                      #{order.orderNumber || order.id}
                    </span>
                    <Badge variant="sage" size="sm">
                      {order.status || 'Pending'}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Right: Quick Actions & Stock Alerts Snapshot */}
        <div className="space-y-6 lg:col-span-5">
          {/* Quick Actions Grid */}
          <section
            aria-labelledby="dashboard-quick-actions-heading"
            className="surface-card p-6"
          >
            <div className="border-b border-walnut-brown/12 pb-3.5">
              <h2
                id="dashboard-quick-actions-heading"
                className="heading-card text-walnut-brown"
              >
                Quick Actions
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.key}
                    to={action.to}
                    className="focus-heritage group flex items-center gap-3 rounded-xl border border-walnut-brown/15 bg-warm-cream/55 p-3.5 transition-all hover:border-sage-green hover:bg-sage-surface/30"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pure-white text-sage-green shadow-2xs transition-colors group-hover:bg-walnut-brown group-hover:text-amber-glow">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-sans text-xs font-bold text-walnut-brown">
                        {action.title}
                      </p>
                      <p className="truncate text-[11px] text-walnut-brown/70">
                        {action.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Inventory Snapshot */}
          <section
            aria-labelledby="dashboard-inventory-snapshot-heading"
            className="surface-card p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-walnut-brown/12 pb-3.5">
              <h2
                id="dashboard-inventory-snapshot-heading"
                className="heading-card text-walnut-brown"
              >
                Inventory Snapshot
              </h2>

              <Link
                to={ADMIN_ROUTES.INVENTORY}
                className="focus-heritage inline-flex items-center gap-1 rounded text-xs font-semibold text-sage-green transition-colors hover:text-walnut-brown"
              >
                <span>Manage Stock</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {previewStockAlerts.length === 0 ? (
              <p className="mt-4 text-xs text-walnut-brown/75">
                All catalog items are currently well stocked.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-walnut-brown/10">
                {previewStockAlerts.map((alert) => (
                  <li
                    key={alert.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-walnut-brown">
                        {alert.productName}
                      </p>
                      <p className="mt-0.5 text-walnut-brown/70">
                        {alert.variantLabel} &bull;{' '}
                        <span className="tabular-nums font-medium">
                          {alert.stock} left
                        </span>
                      </p>
                    </div>

                    {alert.status === 'out_of_stock' ? (
                      <Badge variant="urgent" size="sm">
                        Out of Stock
                      </Badge>
                    ) : (
                      <Badge variant="amber" size="sm">
                        Low Stock
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
