import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import Badge from '../common/Badge.jsx';
import Input from '../common/Input.jsx';
import PrimaryButton from '../common/PrimaryButton.jsx';
import Select from '../common/Select.jsx';

export const ORDER_STATUS_OPTIONS = [
  {
    value: 'pending',
    label: 'Pending',
    badgeVariant: 'amber',
    isTerminal: false,
  },
  {
    value: 'confirmed',
    label: 'Confirmed',
    badgeVariant: 'sage',
    isTerminal: false,
  },
  {
    value: 'preparing',
    label: 'Preparing',
    badgeVariant: 'amber',
    isTerminal: false,
  },
  {
    value: 'out_for_delivery',
    label: 'Out for Delivery',
    badgeVariant: 'sage',
    isTerminal: false,
  },
  {
    value: 'ready_for_pickup',
    label: 'Ready for Pickup',
    badgeVariant: 'sage',
    isTerminal: false,
  },
  {
    value: 'delivered',
    label: 'Delivered',
    badgeVariant: 'walnut',
    isTerminal: true,
  },
  {
    value: 'picked_up',
    label: 'Picked Up',
    badgeVariant: 'walnut',
    isTerminal: true,
  },
  {
    value: 'cancelled',
    label: 'Cancelled',
    badgeVariant: 'urgent',
    isTerminal: true,
  },
];

export const ALLOWED_STATUS_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['out_for_delivery', 'ready_for_pickup', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  ready_for_pickup: ['picked_up', 'cancelled'],
  delivered: [],
  picked_up: [],
  cancelled: [],
};

const ORDER_STATUS_MAP = ORDER_STATUS_OPTIONS.reduce((acc, option) => {
  acc[option.value] = option;
  return acc;
}, {});

const STATUS_ALIASES = {
  placed: 'pending',
  pending: 'pending',
  confirmed: 'confirmed',
  preparing: 'preparing',
  'out for delivery': 'out_for_delivery',
  out_for_delivery: 'out_for_delivery',
  'ready for pickup': 'ready_for_pickup',
  ready_for_pickup: 'ready_for_pickup',
  delivered: 'delivered',
  'picked up': 'picked_up',
  picked_up: 'picked_up',
  cancelled: 'cancelled',
};

const HOME_DELIVERY_ONLY_STATUSES = new Set(['out_for_delivery', 'delivered']);
const STORE_PICKUP_ONLY_STATUSES = new Set(['ready_for_pickup', 'picked_up']);

/**
 * Normalizes order status values (both canonical snake_case keys and display labels).
 *
 * @param {string} [status='pending']
 * @returns {string}
 */
export function normalizeOrderStatus(status = 'pending') {
  const cleaned = String(status ?? '')
    .trim()
    .toLowerCase();
  return STATUS_ALIASES[cleaned] || 'pending';
}

/**
 * Normalizes fulfillment method across frontend ('home_delivery' | 'store_pickup')
 * and backend schema labels ('Home Delivery' | 'Store Pickup').
 *
 * @param {string} [deliveryMethod='home_delivery']
 * @returns {'home_delivery' | 'store_pickup'}
 */
export function normalizeOrderDeliveryMethod(deliveryMethod = 'home_delivery') {
  const cleaned = String(deliveryMethod ?? '')
    .trim()
    .toLowerCase();
  if (cleaned === 'store_pickup' || cleaned === 'store pickup') {
    return 'store_pickup';
  }
  return 'home_delivery';
}

/**
 * Returns metadata ({ value, label, badgeVariant, isTerminal }) for a canonical status.
 *
 * @param {string} [status='pending']
 */
export function getOrderStatusMeta(status = 'pending') {
  const normalized = normalizeOrderStatus(status);
  return ORDER_STATUS_MAP[normalized] || ORDER_STATUS_OPTIONS[0];
}

/**
 * Computes valid next order status transitions filtered by fulfillment method:
 * - home_delivery: excludes ready_for_pickup & picked_up
 * - store_pickup: excludes out_for_delivery & delivered
 *
 * @param {string} [currentStatus='pending']
 * @param {string} [deliveryMethod='home_delivery']
 * @returns {string[]}
 */
export function getAllowedNextStatuses(
  currentStatus = 'pending',
  deliveryMethod = 'home_delivery',
) {
  const normalizedStatus = normalizeOrderStatus(currentStatus);
  const normalizedMethod = normalizeOrderDeliveryMethod(deliveryMethod);
  const rawTransitions = ALLOWED_STATUS_TRANSITIONS[normalizedStatus] || [];

  return rawTransitions.filter((nextStatus) => {
    if (normalizedMethod === 'store_pickup') {
      return !HOME_DELIVERY_ONLY_STATUSES.has(nextStatus);
    }
    return !STORE_PICKUP_ONLY_STATUSES.has(nextStatus);
  });
}

/**
 * Reusable Admin StatusUpdater control enforcing canonical order lifecycle
 * transitions and optional cancellation notes.
 */
export function StatusUpdater({
  currentStatus = 'pending',
  deliveryMethod = 'home_delivery',
  onUpdateStatus,
  disabled = false,
  isUpdating = false,
  className = '',
}) {
  const normalizedCurrent = normalizeOrderStatus(currentStatus);
  const currentMeta = getOrderStatusMeta(normalizedCurrent);

  const allowedNextStatuses = useMemo(
    () => getAllowedNextStatuses(normalizedCurrent, deliveryMethod),
    [normalizedCurrent, deliveryMethod],
  );

  const nextStatusOptions = useMemo(
    () =>
      allowedNextStatuses.map((statusKey) => {
        const meta = getOrderStatusMeta(statusKey);
        return {
          value: meta.value,
          label: meta.label,
        };
      }),
    [allowedNextStatuses],
  );

  const [selectedStatus, setSelectedStatus] = useState(
    () => allowedNextStatuses[0] || '',
  );
  const [cancellationNote, setCancellationNote] = useState('');

  useEffect(() => {
    setSelectedStatus(allowedNextStatuses[0] || '');
    setCancellationNote('');
  }, [normalizedCurrent, deliveryMethod, allowedNextStatuses]);

  const isTerminal = allowedNextStatuses.length === 0;
  const isCancelSelected = selectedStatus === 'cancelled';

  const handleStatusSelectChange = (event) => {
    const nextVal = event.target.value;
    setSelectedStatus(nextVal);
    if (nextVal !== 'cancelled') {
      setCancellationNote('');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (
      disabled ||
      isUpdating ||
      isTerminal ||
      !selectedStatus ||
      !allowedNextStatuses.includes(selectedStatus)
    ) {
      return;
    }

    const trimmedNote = isCancelSelected ? cancellationNote.trim() : '';
    onUpdateStatus?.(selectedStatus, trimmedNote);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-walnut-brown/15 bg-warm-cream/45 p-4 sm:p-5 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-walnut-brown/75">
            Order Fulfillment Status
          </p>
          <p className="text-xs text-walnut-brown/75">
            Only valid transitions for{' '}
            <strong className="font-semibold text-walnut-brown">
              {normalizeOrderDeliveryMethod(deliveryMethod) === 'store_pickup'
                ? 'Store Pickup'
                : 'Home Delivery'}
            </strong>{' '}
            are permitted.
          </p>
        </div>

        <Badge variant={currentMeta.badgeVariant} size="md">
          Current: {currentMeta.label}
        </Badge>
      </div>

      {isTerminal ? (
        <div
          role="status"
          className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
            normalizedCurrent === 'cancelled'
              ? 'border-orange-red/35 bg-orange-red/8 text-orange-red'
              : 'border-sage-green/35 bg-sage-surface/35 text-walnut-brown'
          }`}
        >
          {normalizedCurrent === 'cancelled' ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
              aria-hidden="true"
            />
          )}
          <span>
            This order is marked <strong>{currentMeta.label}</strong> (terminal
            state) and has no further lifecycle transitions.
          </span>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Select
              label="Next Order Status"
              id="status-updater-next-status"
              name="nextStatus"
              value={selectedStatus}
              onChange={handleStatusSelectChange}
              options={nextStatusOptions}
              disabled={disabled || isUpdating}
              className="sm:flex-1"
            />

            <PrimaryButton
              type="submit"
              variant={isCancelSelected ? 'urgent' : 'moss'}
              size="md"
              isLoading={isUpdating}
              disabled={disabled || isUpdating || !selectedStatus}
              leftIcon={
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              }
              className="shrink-0 sm:w-auto"
            >
              Update Status
            </PrimaryButton>
          </div>

          {isCancelSelected && (
            <Input
              label="Cancellation Note (Optional)"
              id="status-updater-cancel-note"
              name="cancellationNote"
              type="text"
              value={cancellationNote}
              onChange={(event) => setCancellationNote(event.target.value)}
              placeholder="e.g. Requested by customer or item out of stock"
              helperText="Saved alongside the cancellation audit entry for customer support visibility."
              disabled={disabled || isUpdating}
            />
          )}
        </div>
      )}
    </form>
  );
}

export default StatusUpdater;
