import { Calendar, Clock, Info } from 'lucide-react';

export const DEFAULT_SCHEDULE_TIME_SLOTS = [
  {
    id: 'morning',
    label: 'Morning',
    window: '10:00 AM – 1:00 PM',
    value: 'Morning (10:00 AM – 1:00 PM)',
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    window: '1:00 PM – 4:00 PM',
    value: 'Afternoon (1:00 PM – 4:00 PM)',
  },
  {
    id: 'evening',
    label: 'Evening',
    window: '4:00 PM – 7:00 PM',
    value: 'Evening (4:00 PM – 7:00 PM)',
  },
];

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatLocalIsoDate(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generates upcoming selectable local calendar dates starting from `referenceDate`.
 * Uses local calendar math to avoid UTC timezone date shifts.
 *
 * @param {number} [daysCount=7]
 * @param {Date} [referenceDate=new Date()]
 * @returns {Array<{ value: string, label: string, subLabel: string, displayLabel: string }>}
 */
export function buildUpcomingScheduleDates(
  daysCount = 7,
  referenceDate = new Date(),
) {
  const safeCount = Math.max(1, Math.min(14, Number(daysCount) || 7));
  const baseDate =
    referenceDate instanceof Date && !Number.isNaN(referenceDate.getTime())
      ? new Date(
          referenceDate.getFullYear(),
          referenceDate.getMonth(),
          referenceDate.getDate(),
        )
      : new Date();

  const dates = [];
  for (let offset = 0; offset < safeCount; offset += 1) {
    const candidate = new Date(
      baseDate.getFullYear(),
      baseDate.getMonth(),
      baseDate.getDate() + offset,
    );
    const isoValue = formatLocalIsoDate(candidate);
    const weekday = WEEKDAY_SHORT[candidate.getDay()];
    const dayNum = candidate.getDate();
    const monthName = MONTH_SHORT[candidate.getMonth()];
    const dateShort = `${dayNum} ${monthName}`;

    let label = weekday;
    let displayLabel = `${weekday}, ${dateShort}`;
    if (offset === 0) {
      label = 'Today';
      displayLabel = `Today, ${dateShort}`;
    } else if (offset === 1) {
      label = 'Tomorrow';
      displayLabel = `Tomorrow, ${dateShort}`;
    }

    dates.push({
      value: isoValue,
      label,
      subLabel: dateShort,
      displayLabel,
    });
  }

  return dates;
}

function normalizeDateOptions(availableDates) {
  if (!Array.isArray(availableDates) || availableDates.length === 0) {
    return buildUpcomingScheduleDates(7);
  }

  return availableDates
    .map((entry) => {
      if (typeof entry === 'string') {
        return {
          value: entry,
          label: entry,
          subLabel: '',
          displayLabel: entry,
        };
      }
      if (entry && typeof entry === 'object' && entry.value) {
        return {
          value: String(entry.value),
          label: String(entry.label || entry.value),
          subLabel: String(entry.subLabel || ''),
          displayLabel: String(entry.displayLabel || entry.label || entry.value),
        };
      }
      return null;
    })
    .filter(Boolean);
}

function normalizeTimeSlots(timeSlots) {
  if (!Array.isArray(timeSlots) || timeSlots.length === 0) {
    return DEFAULT_SCHEDULE_TIME_SLOTS;
  }

  return timeSlots
    .map((slot) => {
      if (typeof slot === 'string') {
        return {
          id: slot,
          label: slot,
          window: '',
          value: slot,
        };
      }
      if (slot && typeof slot === 'object' && (slot.value || slot.label)) {
        const val = String(slot.value || slot.label);
        return {
          id: String(slot.id || val),
          label: String(slot.label || val),
          window: String(slot.window || ''),
          value: val,
        };
      }
      return null;
    })
    .filter(Boolean);
}

/**
 * Accessible Delivery / Store Pickup date and time slot selector component.
 */
export function DeliveryScheduleSelector({
  deliveryMethod = 'home_delivery',
  selectedDate = '',
  selectedSlot = '',
  onDateChange,
  onSlotChange,
  availableDates,
  timeSlots,
  error = '',
  className = '',
}) {
  const isPickup = deliveryMethod === 'store_pickup';
  const resolvedDates = normalizeDateOptions(availableDates);
  const resolvedSlots = normalizeTimeSlots(timeSlots);

  const dateGroupLabel = isPickup
    ? 'Preferred Pickup Date'
    : 'Preferred Delivery Date';
  const slotGroupLabel = isPickup
    ? 'Preferred Pickup Time Slot'
    : 'Preferred Delivery Time Slot';

  return (
    <div className={`space-y-5 ${className}`.trim()}>
      {/* Dynamic Date Picker Row */}
      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <Calendar
            className="h-4 w-4 text-sage-green"
            aria-hidden="true"
          />
          <p className="font-sans text-xs font-semibold uppercase tracking-wide text-walnut-brown/80">
            {dateGroupLabel}
          </p>
        </div>

        <div
          role="group"
          aria-label={dateGroupLabel}
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-7"
        >
          {resolvedDates.map((dateOption) => {
            const isSelected = selectedDate === dateOption.value;
            return (
              <button
                key={dateOption.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onDateChange?.(dateOption.value)}
                className={`focus-heritage flex cursor-pointer flex-col items-center justify-center rounded-xl border px-2.5 py-2.5 text-center transition-all duration-150 ${
                  isSelected
                    ? 'border-sage-green bg-sage-surface/25 ring-2 ring-sage-green/45 shadow-2xs'
                    : 'border-walnut-brown/15 bg-pure-white hover:border-sage-green/60 hover:bg-warm-cream/45'
                }`}
              >
                <span className="font-sans text-xs font-bold text-walnut-brown">
                  {dateOption.label}
                </span>
                {dateOption.subLabel && (
                  <span className="mt-0.5 text-[11px] font-medium text-walnut-brown/70">
                    {dateOption.subLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Time Slot Selector Cards */}
      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <Clock className="h-4 w-4 text-sage-green" aria-hidden="true" />
          <p className="font-sans text-xs font-semibold uppercase tracking-wide text-walnut-brown/80">
            {slotGroupLabel}
          </p>
        </div>

        <div
          role="group"
          aria-label={slotGroupLabel}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {resolvedSlots.map((slotOption) => {
            const isSelected = selectedSlot === slotOption.value;
            return (
              <button
                key={slotOption.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSlotChange?.(slotOption.value)}
                className={`focus-heritage flex cursor-pointer flex-col items-start rounded-xl border px-4 py-3 text-left transition-all duration-150 ${
                  isSelected
                    ? 'border-sage-green bg-sage-surface/25 ring-2 ring-sage-green/45 shadow-2xs'
                    : 'border-walnut-brown/15 bg-pure-white hover:border-sage-green/60 hover:bg-warm-cream/45'
                }`}
              >
                <span className="font-sans text-sm font-bold text-walnut-brown">
                  {slotOption.label}
                </span>
                {slotOption.window && (
                  <span className="mt-0.5 text-xs font-medium text-walnut-brown/75">
                    {slotOption.window}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Validation Error Alert if missing */}
      {error && (
        <p
          role="alert"
          className="text-xs font-medium text-orange-red"
        >
          {error}
        </p>
      )}

      {/* Owner Policy / Placeholder Notice */}
      <div className="flex items-start gap-2 rounded-xl border border-walnut-brown/12 bg-warm-cream/55 px-3.5 py-2.5 text-xs leading-relaxed text-walnut-brown/80">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
          aria-hidden="true"
        />
        <span>
          Illustrative time slots &mdash; final delivery/pickup hours will be
          configured by the shop owner.
        </span>
      </div>
    </div>
  );
}

export default DeliveryScheduleSelector;
