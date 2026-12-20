import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  Info,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  Search,
  ShoppingBag,
  Store,
  Truck,
  User,
} from 'lucide-react';
import {
  Badge,
  EmptyState,
  Input,
  Modal,
  SecondaryButton,
  Select,
  StatusUpdater,
  ToastNotification,
} from '../../components/index.js';
import {
  ORDER_STATUS_OPTIONS,
  getOrderStatusMeta,
  normalizeOrderDeliveryMethod,
  normalizeOrderStatus,
} from '../../components/admin/StatusUpdater.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';
import { LOCATION_SUMMARY } from '../../utils/brandConfig.js';
import { formatINR } from '../../utils/uiHelpers.js';

function getOrderId(order) {
  return String(order?.orderNumber || order?.orderId || order?._id || '').trim();
}

function getOrderStatus(order) {
  return normalizeOrderStatus(order?.orderStatus || order?.status || 'pending');
}

function getOrderDeliveryMethod(order) {
  return normalizeOrderDeliveryMethod(
    order?.deliveryMethod || order?.fulfillmentType || 'home_delivery',
  );
}

function normalizeOrderPaymentMethod(method = '') {
  const cleaned = String(method ?? '')
    .trim()
    .toLowerCase();
  if (
    cleaned === 'online' ||
    cleaned === 'razorpay' ||
    cleaned.includes('online')
  ) {
    return 'online';
  }
  return 'cod';
}

function getOrderPaymentLabel(paymentMethod = 'cod') {
  return normalizeOrderPaymentMethod(paymentMethod) === 'online'
    ? 'Online Payment'
    : 'Cash on Delivery';
}

function getOrderPaymentStatus(order) {
  const raw = String(
    order?.paymentStatus || order?.payment?.status || 'Pending',
  ).trim();
  return raw || 'Pending';
}

function getPaymentBadgeVariant(paymentStatus = 'Pending') {
  const lowered = String(paymentStatus).toLowerCase();
  if (lowered === 'paid' || lowered === 'captured') {
    return 'sage';
  }
  if (lowered === 'failed') {
    return 'urgent';
  }
  if (lowered === 'refunded') {
    return 'cream';
  }
  return 'amber';
}

function getOrderCustomer(order) {
  const customerObj = order?.customer || order?.guestInfo || {};
  const addressObj = order?.deliveryAddress || {};

  return {
    name: String(
      customerObj.fullName ||
        customerObj.name ||
        order?.customerName ||
        addressObj.recipientName ||
        'Customer',
    ).trim(),
    phone: String(
      customerObj.phone ||
        order?.customerPhone ||
        addressObj.phone ||
        '—',
    ).trim(),
    email: String(customerObj.email || order?.customerEmail || '').trim(),
    isGuest: Boolean(order?.guestInfo && !order?.userId),
  };
}

function getOrderItems(order) {
  const rawItems = Array.isArray(order?.items) ? order.items : [];
  return rawItems.map((item, idx) => {
    const quantity = Math.max(1, Number(item?.quantity) || 1);
    const unitPrice = Number(item?.unitPrice ?? item?.price) || 0;
    const lineTotal =
      item?.lineTotal !== undefined && item?.lineTotal !== null
        ? Number(item.lineTotal) || 0
        : unitPrice * quantity;

    return {
      key: `${item?.productId || item?.slug || item?.productName || 'item'}-${idx}`,
      productName: item?.productName || item?.name || 'Traditional Sweet',
      weightLabel: item?.weightLabel || item?.weight || item?.variantLabel || 'Standard',
      quantity,
      unitPrice,
      lineTotal,
    };
  });
}

function getOrderPricing(order, normalizedItems) {
  const pricing = order?.pricing || {};
  const computedSubtotal = normalizedItems.reduce(
    (sum, item) => sum + item.lineTotal,
    0,
  );
  const subtotal =
    pricing.subtotal !== undefined
      ? Number(pricing.subtotal) || 0
      : computedSubtotal;
  const discountAmount = Number(
    pricing.discount ?? pricing.discountAmount ?? 0,
  ) || 0;
  const deliveryCharge = Number(pricing.deliveryCharge ?? 0) || 0;
  const totalAmount =
    pricing.totalAmount !== undefined
      ? Number(pricing.totalAmount) || 0
      : pricing.finalTotal !== undefined
        ? Number(pricing.finalTotal) || 0
        : Math.max(0, subtotal - discountAmount + deliveryCharge);

  return {
    subtotal,
    discountAmount,
    deliveryCharge,
    totalAmount,
  };
}

function formatOrderTimestamp(rawTimestamp) {
  if (!rawTimestamp) {
    return '';
  }
  const dateObj = new Date(rawTimestamp);
  if (Number.isNaN(dateObj.getTime())) {
    return String(rawTimestamp);
  }
  return dateObj.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Pure filter helper for Admin Orders Queue across query, status,
 * delivery method, and payment method.
 *
 * @param {Array} [orders=[]]
 * @param {Object} [filters]
 * @returns {Array}
 */
export function filterAdminOrders(
  orders = [],
  {
    query = '',
    status = 'all',
    deliveryMethod = 'all',
    paymentMethod = 'all',
  } = {},
) {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const normalizedQuery = String(query ?? '')
    .trim()
    .toLowerCase();

  return safeOrders.filter((order) => {
    if (!order || typeof order !== 'object') {
      return false;
    }

    if (status && status !== 'all') {
      if (getOrderStatus(order) !== normalizeOrderStatus(status)) {
        return false;
      }
    }

    if (deliveryMethod && deliveryMethod !== 'all') {
      if (
        getOrderDeliveryMethod(order) !==
        normalizeOrderDeliveryMethod(deliveryMethod)
      ) {
        return false;
      }
    }

    if (paymentMethod && paymentMethod !== 'all') {
      const orderPayment = normalizeOrderPaymentMethod(
        order.paymentMethod || order.payment?.method,
      );
      if (orderPayment !== normalizeOrderPaymentMethod(paymentMethod)) {
        return false;
      }
    }

    if (normalizedQuery) {
      const customer = getOrderCustomer(order);
      const haystack = [
        getOrderId(order),
        customer.name,
        customer.phone,
        customer.email,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Admin Order Management Page (/admin/orders).
 * Accepts optional initialOrders (or orders) prop for testing / Phase 17 live API hydration;
 * defaults strictly to [] so zero fabricated orders appear in preview mode.
 */
export function AdminOrdersPage({ initialOrders, orders: ordersProp }) {
  const navigate = useNavigate();

  const [orders, setOrders] = useState(() => {
    if (Array.isArray(initialOrders)) {
      return initialOrders;
    }
    if (Array.isArray(ordersProp)) {
      return ordersProp;
    }
    return [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deliveryFilter, setDeliveryFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');

  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Orders | Ramesh Sweet Shop Owner Console';

    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = ({ type = 'info', title, message }) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    const toastId = Date.now();
    setToast({ id: toastId, type, title, message });
    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === toastId ? null : current));
    }, 4000);
  };

  const orderKpis = useMemo(() => {
    let pending = 0;
    let preparing = 0;
    let completed = 0;

    for (const order of orders) {
      const normalizedStatus = getOrderStatus(order);
      if (normalizedStatus === 'pending') {
        pending += 1;
      } else if (normalizedStatus === 'preparing') {
        preparing += 1;
      } else if (
        normalizedStatus === 'delivered' ||
        normalizedStatus === 'picked_up'
      ) {
        completed += 1;
      }
    }

    return {
      total: orders.length,
      pending,
      preparing,
      completed,
    };
  }, [orders]);

  const filteredOrders = useMemo(
    () =>
      filterAdminOrders(orders, {
        query: searchQuery,
        status: statusFilter,
        deliveryMethod: deliveryFilter,
        paymentMethod: paymentFilter,
      }),
    [orders, searchQuery, statusFilter, deliveryFilter, paymentFilter],
  );

  const selectedOrder = useMemo(
    () => orders.find((item) => getOrderId(item) === selectedOrderId) || null,
    [orders, selectedOrderId],
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'all' ||
    deliveryFilter !== 'all' ||
    paymentFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setDeliveryFilter('all');
    setPaymentFilter('all');
  };

  const handleUpdateOrderStatus = (targetOrderId, nextStatus, note = '') => {
    const meta = getOrderStatusMeta(nextStatus);
    const updatedTimestamp = new Date().toISOString();

    setOrders((prev) =>
      prev.map((order) => {
        if (getOrderId(order) !== targetOrderId) {
          return order;
        }

        const existingHistory = Array.isArray(order.statusHistory)
          ? order.statusHistory
          : [];

        const updatedRecord = {
          ...order,
          orderStatus: nextStatus,
          status: nextStatus,
          statusHistory: [
            ...existingHistory,
            {
              status: nextStatus,
              timestamp: updatedTimestamp,
              note: note || `Status updated to ${meta.label} (preview)`,
            },
          ],
        };

        if (nextStatus === 'cancelled' && note) {
          updatedRecord.cancellationReason = note;
        }

        return updatedRecord;
      }),
    );

    showToast({
      type: nextStatus === 'cancelled' ? 'warning' : 'success',
      title: `Order ${targetOrderId} Updated`,
      message: `Transitioned status to "${meta.label}" in preview console state.`,
    });
  };

  const statusSelectOptions = [
    { value: 'all', label: 'All Statuses' },
    ...ORDER_STATUS_OPTIONS.map((opt) => ({
      value: opt.value,
      label: opt.label,
    })),
  ];

  const deliverySelectOptions = [
    { value: 'all', label: 'All' },
    { value: 'home_delivery', label: 'Home Delivery' },
    { value: 'store_pickup', label: 'Store Pickup' },
  ];

  const paymentSelectOptions = [
    { value: 'all', label: 'All' },
    { value: 'cod', label: 'Cash on Delivery' },
    { value: 'online', label: 'Online Payment' },
  ];

  const selectedOrderCustomer = selectedOrder
    ? getOrderCustomer(selectedOrder)
    : null;
  const selectedOrderItems = selectedOrder
    ? getOrderItems(selectedOrder)
    : [];
  const selectedOrderPricing = selectedOrder
    ? getOrderPricing(selectedOrder, selectedOrderItems)
    : null;
  const selectedOrderMethod = selectedOrder
    ? getOrderDeliveryMethod(selectedOrder)
    : 'home_delivery';
  const selectedOrderStatus = selectedOrder
    ? getOrderStatus(selectedOrder)
    : 'pending';
  const selectedOrderPaymentMethod = selectedOrder
    ? normalizeOrderPaymentMethod(
        selectedOrder.paymentMethod || selectedOrder.payment?.method,
      )
    : 'cod';
  const selectedOrderPaymentStatus = selectedOrder
    ? getOrderPaymentStatus(selectedOrder)
    : 'Pending';

  return (
    <div className="space-y-6">
      {/* Header & Preview Notice */}
      <section className="surface-card overflow-hidden border border-walnut-brown/12">
        <div className="bg-sage-surface/35 px-6 py-5 sm:px-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="heading-section text-walnut-brown">
                  Order Management
                </h2>
                <Badge variant="amber" size="sm">
                  UI Preview Mode
                </Badge>
              </div>
              <p className="body-default max-w-2xl text-walnut-brown/80">
                Monitor incoming customer sweet orders, inspect COD / Razorpay
                payment snapshots, and advance fulfillment states accurately.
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
            Live orders connect in Phases 14 &amp; 17 (<code>GET</code> /{' '}
            <code>PATCH /api/v1/orders</code>) &mdash; zero fake production
            orders are fabricated in UI preview mode.
          </span>
        </div>
      </section>

      {/* Summary KPI Row */}
      <section
        aria-label="Order queue status summary"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <div className="surface-card rounded-2xl border border-walnut-brown/15 bg-pure-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-walnut-brown/70">
              Total Orders
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sage-surface/45 text-walnut-brown">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-walnut-brown sm:text-3xl">
            {orderKpis.total}
          </p>
        </div>

        <div className="surface-card rounded-2xl border border-walnut-brown/15 bg-pure-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-walnut-brown/70">
              Pending
            </span>
            <Badge variant="amber" size="sm">
              Queue
            </Badge>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-walnut-brown sm:text-3xl">
            {orderKpis.pending}
          </p>
        </div>

        <div className="surface-card rounded-2xl border border-walnut-brown/15 bg-pure-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-walnut-brown/70">
              Preparing
            </span>
            <Badge variant="sage" size="sm">
              Kitchen
            </Badge>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-walnut-brown sm:text-3xl">
            {orderKpis.preparing}
          </p>
        </div>

        <div className="surface-card rounded-2xl border border-walnut-brown/15 bg-pure-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-walnut-brown/70">
              Completed / Delivered
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sage-surface/45 text-sage-green">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-walnut-brown sm:text-3xl">
            {orderKpis.completed}
          </p>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section
        aria-label="Search and filter orders"
        className="surface-card p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Input
              label="Search Orders"
              id="admin-orders-search"
              name="search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search Order ID, customer name, or phone..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              label="Order Status"
              id="admin-orders-status-filter"
              name="status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              options={statusSelectOptions}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              label="Delivery Method"
              id="admin-orders-delivery-filter"
              name="deliveryMethod"
              value={deliveryFilter}
              onChange={(event) => setDeliveryFilter(event.target.value)}
              options={deliverySelectOptions}
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              label="Payment Method"
              id="admin-orders-payment-filter"
              name="paymentMethod"
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
              options={paymentSelectOptions}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-walnut-brown/10 pt-3.5 text-xs text-walnut-brown/75">
          <span>
            Showing{' '}
            <strong className="tabular-nums text-walnut-brown">
              {filteredOrders.length}
            </strong>{' '}
            of{' '}
            <strong className="tabular-nums text-walnut-brown">
              {orders.length}
            </strong>{' '}
            orders
          </span>

          {hasActiveFilters && (
            <SecondaryButton
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Reset Filters
            </SecondaryButton>
          )}
        </div>
      </section>

      {/* Responsive Orders Table or Honest Empty State */}
      <section
        aria-label="Customer orders queue"
        className="surface-card overflow-hidden"
      >
        {orders.length === 0 ? (
          <div className="p-6 sm:p-10">
            <EmptyState
              icon={ShoppingBag}
              title="No live orders connected yet"
              description="Customer checkout orders will stream into this queue once Razorpay checkout (Phase 14) and backend Orders APIs (Phase 17) are connected."
              actionLabel="Back to Dashboard"
              onAction={() => navigate(ADMIN_ROUTES.DASHBOARD)}
              className="border-dashed border-walnut-brown/20 bg-warm-cream/40 shadow-none"
            />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-6 sm:p-10">
            <EmptyState
              icon={Search}
              title="No matching orders found"
              description="No orders match the active search keyword or filter selections. Reset filters to view all loaded orders."
              actionLabel="Reset Filters"
              onAction={handleResetFilters}
              className="border-dashed border-walnut-brown/20 bg-warm-cream/40 shadow-none"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-walnut-brown/12 text-left text-sm">
              <thead className="bg-warm-cream/75 text-xs font-semibold uppercase tracking-wider text-walnut-brown/80">
                <tr>
                  <th scope="col" className="px-5 py-3.5">
                    Order ID
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Customer
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Fulfillment &amp; Slot
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Items
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Total
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Payment Status
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Order Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-walnut-brown/10 bg-pure-white">
                {filteredOrders.map((order) => {
                  const orderId = getOrderId(order);
                  const customer = getOrderCustomer(order);
                  const deliveryMethod = getOrderDeliveryMethod(order);
                  const isPickup = deliveryMethod === 'store_pickup';
                  const items = getOrderItems(order);
                  const totalQty = items.reduce(
                    (sum, item) => sum + item.quantity,
                    0,
                  );
                  const pricing = getOrderPricing(order, items);
                  const paymentMethod = normalizeOrderPaymentMethod(
                    order.paymentMethod || order.payment?.method,
                  );
                  const paymentStatus = getOrderPaymentStatus(order);
                  const statusMeta = getOrderStatusMeta(getOrderStatus(order));
                  const slot = order.scheduledSlot || order.schedule || {};
                  const slotSummary = [
                    slot.dateLabel || slot.date,
                    slot.timeSlotLabel || slot.timeWindow,
                  ]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <tr
                      key={orderId}
                      className="transition-colors hover:bg-warm-cream/40"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="font-mono text-xs font-bold text-walnut-brown">
                          {orderId}
                        </p>
                        {order.createdAt && (
                          <p className="mt-0.5 text-[11px] text-walnut-brown/65">
                            {formatOrderTimestamp(order.createdAt)}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-semibold text-walnut-brown">
                          {customer.name}
                        </p>
                        <p className="mt-0.5 text-xs tabular-nums text-walnut-brown/75">
                          {customer.phone}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-walnut-brown">
                          {isPickup ? (
                            <Store
                              className="h-3.5 w-3.5 text-sage-green"
                              aria-hidden="true"
                            />
                          ) : (
                            <Truck
                              className="h-3.5 w-3.5 text-sage-green"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {isPickup ? 'Store Pickup' : 'Home Delivery'}
                          </span>
                        </div>
                        {slotSummary && (
                          <p className="mt-0.5 text-[11px] text-walnut-brown/70">
                            {slotSummary}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-xs font-semibold tabular-nums text-walnut-brown">
                          {totalQty} {totalQty === 1 ? 'pack' : 'packs'}
                        </p>
                        {items[0] && (
                          <p className="mt-0.5 max-w-[180px] truncate text-[11px] text-walnut-brown/70">
                            {items[0].productName} ({items[0].weightLabel})
                            {items.length > 1
                              ? ` +${items.length - 1} more`
                              : ''}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums text-walnut-brown">
                        {formatINR(pricing.totalAmount)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="space-y-1">
                          <Badge
                            variant={getPaymentBadgeVariant(paymentStatus)}
                            size="sm"
                          >
                            {paymentStatus}
                          </Badge>
                          <p className="text-[11px] text-walnut-brown/70">
                            {getOrderPaymentLabel(paymentMethod)}
                          </p>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <Badge variant={statusMeta.badgeVariant} size="sm">
                          {statusMeta.label}
                        </Badge>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <SecondaryButton
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrderId(orderId)}
                          leftIcon={
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          }
                        >
                          View Details
                        </SecondaryButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Order Details Modal */}
      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        title={
          selectedOrder ? `Order ${getOrderId(selectedOrder)}` : 'Order Details'
        }
        subtitle={
          selectedOrder
            ? `${selectedOrderMethod === 'store_pickup' ? 'Store Pickup' : 'Home Delivery'}${
                selectedOrder.createdAt
                  ? ` · Placed ${formatOrderTimestamp(selectedOrder.createdAt)}`
                  : ''
              }`
            : ''
        }
        size="lg"
        footer={
          <SecondaryButton
            variant="outline"
            size="sm"
            onClick={() => setSelectedOrderId(null)}
          >
            Close
          </SecondaryButton>
        }
      >
        {selectedOrder && selectedOrderCustomer && selectedOrderPricing && (
          <div className="space-y-5">
            {/* Customer & Fulfillment Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-walnut-brown/12 bg-warm-cream/40 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-walnut-brown/75">
                  <User className="h-3.5 w-3.5 text-sage-green" aria-hidden="true" />
                  <span>Customer Details</span>
                </div>
                <p className="mt-2 font-semibold text-walnut-brown">
                  {selectedOrderCustomer.name}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs tabular-nums text-walnut-brown/80">
                  <Phone className="h-3.5 w-3.5 text-walnut-brown/60" aria-hidden="true" />
                  <span>{selectedOrderCustomer.phone}</span>
                </p>
                {selectedOrderCustomer.email && (
                  <p className="mt-1 text-xs text-walnut-brown/75">
                    {selectedOrderCustomer.email}
                  </p>
                )}
                <div className="mt-2">
                  <Badge variant="cream" size="sm">
                    {selectedOrderCustomer.isGuest
                      ? 'Guest Checkout'
                      : 'Registered Customer'}
                  </Badge>
                </div>
              </div>

              <div className="rounded-xl border border-walnut-brown/12 bg-warm-cream/40 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-walnut-brown/75">
                  {selectedOrderMethod === 'store_pickup' ? (
                    <Store
                      className="h-3.5 w-3.5 text-sage-green"
                      aria-hidden="true"
                    />
                  ) : (
                    <MapPin
                      className="h-3.5 w-3.5 text-sage-green"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {selectedOrderMethod === 'store_pickup'
                      ? 'Store Pickup Point'
                      : 'Delivery Address'}
                  </span>
                </div>

                {selectedOrderMethod === 'store_pickup' ? (
                  <p className="mt-2 text-xs leading-relaxed text-walnut-brown/85">
                    {LOCATION_SUMMARY}
                  </p>
                ) : selectedOrder.deliveryAddress ? (
                  <p className="mt-2 text-xs leading-relaxed text-walnut-brown/85">
                    {[
                      selectedOrder.deliveryAddress.streetAddress,
                      selectedOrder.deliveryAddress.landmark,
                      selectedOrder.deliveryAddress.areaName,
                      selectedOrder.deliveryAddress.pincode,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-walnut-brown/70">
                    Address snapshot unavailable.
                  </p>
                )}

                {(selectedOrder.scheduledSlot || selectedOrder.schedule) && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-walnut-brown">
                    <Calendar
                      className="h-3.5 w-3.5 text-sage-green"
                      aria-hidden="true"
                    />
                    <span>
                      {[
                        selectedOrder.scheduledSlot?.dateLabel ||
                          selectedOrder.scheduledSlot?.date ||
                          selectedOrder.schedule?.dateLabel,
                        selectedOrder.scheduledSlot?.timeWindow ||
                          selectedOrder.scheduledSlot?.timeSlotLabel ||
                          selectedOrder.schedule?.timeSlotLabel,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* Itemized Sweets List */}
            <div className="rounded-xl border border-walnut-brown/12 bg-pure-white">
              <div className="flex items-center justify-between border-b border-walnut-brown/12 bg-warm-cream/55 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-walnut-brown">
                  <Package className="h-3.5 w-3.5 text-sage-green" aria-hidden="true" />
                  <span>Itemized Sweets Snapshot</span>
                </div>
                <span className="text-xs font-semibold tabular-nums text-walnut-brown/75">
                  {selectedOrderItems.length}{' '}
                  {selectedOrderItems.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <ul className="divide-y divide-walnut-brown/10">
                {selectedOrderItems.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-walnut-brown">
                        {item.productName}
                      </p>
                      <p className="mt-0.5 tabular-nums text-walnut-brown/75">
                        {item.weightLabel} &times; {item.quantity} @{' '}
                        {formatINR(item.unitPrice)}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums text-walnut-brown">
                      {formatINR(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Financial Breakdown & Payment Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-walnut-brown/12 bg-pure-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-walnut-brown/75">
                  <CreditCard
                    className="h-3.5 w-3.5 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>Payment Information</span>
                </div>

                <div className="mt-2.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-walnut-brown/75">Method</span>
                    <span className="font-semibold text-walnut-brown">
                      {getOrderPaymentLabel(selectedOrderPaymentMethod)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-walnut-brown/75">Payment Status</span>
                    <Badge
                      variant={getPaymentBadgeVariant(selectedOrderPaymentStatus)}
                      size="sm"
                    >
                      {selectedOrderPaymentStatus}
                    </Badge>
                  </div>
                  {selectedOrder.payment?.razorpayPaymentId && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-walnut-brown/75">Razorpay ID</span>
                      <span className="font-mono text-[11px] text-walnut-brown">
                        {selectedOrder.payment.razorpayPaymentId}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-walnut-brown/12 bg-pure-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-walnut-brown/75">
                  Price Breakdown
                </p>

                <div className="mt-2.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-walnut-brown/75">Subtotal</span>
                    <span className="tabular-nums text-walnut-brown">
                      {formatINR(selectedOrderPricing.subtotal)}
                    </span>
                  </div>
                  {selectedOrderPricing.discountAmount > 0 && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sage-green">
                        Discount
                        {selectedOrder.couponCode
                          ? ` (${selectedOrder.couponCode})`
                          : ''}
                      </span>
                      <span className="tabular-nums font-medium text-sage-green">
                        -{formatINR(selectedOrderPricing.discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-walnut-brown/75">Delivery Charge</span>
                    <span className="tabular-nums text-walnut-brown">
                      {selectedOrderMethod === 'store_pickup'
                        ? 'Free (Pickup)'
                        : selectedOrderPricing.deliveryCharge === 0
                          ? 'Free'
                          : formatINR(selectedOrderPricing.deliveryCharge)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-walnut-brown/12 pt-2 text-sm font-bold text-walnut-brown">
                    <span>Grand Total</span>
                    <span className="tabular-nums">
                      {formatINR(selectedOrderPricing.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {selectedOrderStatus === 'cancelled' &&
              selectedOrder.cancellationReason && (
                <div
                  role="alert"
                  className="rounded-xl border border-orange-red/35 bg-orange-red/8 px-4 py-3 text-xs text-orange-red"
                >
                  <strong>Cancellation Reason:</strong>{' '}
                  {selectedOrder.cancellationReason}
                </div>
              )}

            {/* Embedded Validated StatusUpdater */}
            <StatusUpdater
              currentStatus={selectedOrderStatus}
              deliveryMethod={selectedOrderMethod}
              onUpdateStatus={(nextStatus, note) =>
                handleUpdateOrderStatus(
                  getOrderId(selectedOrder),
                  nextStatus,
                  note,
                )
              }
            />

            {/* Status History Timeline */}
            {Array.isArray(selectedOrder.statusHistory) &&
              selectedOrder.statusHistory.length > 0 && (
                <div className="rounded-xl border border-walnut-brown/12 bg-pure-white p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-walnut-brown/75">
                    <Clock
                      className="h-3.5 w-3.5 text-sage-green"
                      aria-hidden="true"
                    />
                    <span>Status Audit Trail</span>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {selectedOrder.statusHistory.map((entry, idx) => {
                      const entryMeta = getOrderStatusMeta(entry.status);
                      return (
                        <li
                          key={`${entry.status}-${idx}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-warm-cream/45 px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <Badge variant={entryMeta.badgeVariant} size="sm">
                              {entryMeta.label}
                            </Badge>
                            {entry.note && (
                              <span className="text-walnut-brown/80">
                                {entry.note}
                              </span>
                            )}
                          </div>
                          {entry.timestamp && (
                            <span className="tabular-nums text-[11px] text-walnut-brown/65">
                              {formatOrderTimestamp(entry.timestamp)}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
          </div>
        )}
      </Modal>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <div className="fixed right-5 bottom-5 z-50 w-full max-w-sm pl-5">
            <ToastNotification
              id={toast.id}
              type={toast.type}
              title={toast.title}
              message={toast.message}
              onClose={() => setToast(null)}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminOrdersPage;
