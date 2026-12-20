import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Info,
  Mail,
  MapPin,
  Navigation,
  Phone,
  ShoppingBag,
  Store,
  User,
} from 'lucide-react';
import {
  Badge,
  CheckoutOrderSummary,
  Container,
  DeliveryMethodSelector,
  DeliveryScheduleSelector,
  EmptyState,
  Input,
  PaymentMethodSelector,
  PrimaryButton,
  SecondaryButton,
  SectionHeading,
  ToastNotification,
} from '../../components/index.js';
import {
  buildUpcomingScheduleDates,
  DEFAULT_SCHEDULE_TIME_SLOTS,
} from '../../components/customer/DeliveryScheduleSelector.jsx';
import {
  CHECKOUT_PAYMENT_METHODS,
  getPaymentMethodDisplayLabel,
} from '../../components/customer/PaymentMethodSelector.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useCart } from '../../hooks/useCart.js';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import {
  focusFirstInvalidField,
  normalizeIndianPhone,
  validateCheckoutCustomerField,
  validateCheckoutCustomerForm,
  validateCheckoutPaymentMethod,
  validateCheckoutSchedule,
} from '../../utils/authValidation.js';
import { LOCATION_SUMMARY } from '../../utils/brandConfig.js';
import { calculateItemSubtotal } from '../../utils/cartPricing.js';
import {
  buildPreviewOrderId,
  savePreviewOrderToSessionStorage,
} from './OrderSuccessPage.jsx';

const CHECKOUT_CUSTOMER_FIELD_IDS = {
  fullName: 'checkout-full-name',
  phone: 'checkout-phone',
  email: 'checkout-email',
  addressLine: 'checkout-address-line',
  area: 'checkout-area',
  pincode: 'checkout-pincode',
};

/**
 * Customer Checkout Page (/checkout).
 * Sub-phase 09.1 delivers the empty/blocked cart guards, breadcrumb header,
 * 7-field Customer & Delivery Information form with AuthContext prefill + validation,
 * and a compact right-hand Order Summary preview panel.
 */
export function CheckoutPage({ onSaveCustomerDetails, onPlaceOrder }) {
  const navigate = useNavigate();
  const {
    items,
    pricing,
    validation,
    deliveryMethod,
    setDeliveryMethod,
    discountRule,
    clearDiscount,
    clearCart,
  } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [customerInfo, setCustomerInfo] = useState(() => ({
    fullName: user?.fullName || user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    addressLine: '',
    area: '',
    pincode: '',
    landmark: '',
  }));
  const upcomingDates = useMemo(() => buildUpcomingScheduleDates(7), []);
  const [schedule, setSchedule] = useState(() => ({
    date: upcomingDates[0]?.value || '',
    timeSlot: DEFAULT_SCHEDULE_TIME_SLOTS[0]?.value || '',
  }));
  const [scheduleError, setScheduleError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(
    CHECKOUT_PAYMENT_METHODS.COD,
  );
  const [paymentError, setPaymentError] = useState('');
  const [errors, setErrors] = useState({});
  const [isDetailsValidated, setIsDetailsValidated] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Checkout | Ramesh Sweet Shop — Chunar, Mirzapur';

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

  // Smart prefill empty contact fields whenever authenticated user profile becomes available
  useEffect(() => {
    if (!isAuthenticated || !user) {
      return;
    }

    setCustomerInfo((prev) => ({
      ...prev,
      fullName: prev.fullName || user.fullName || user.name || '',
      phone: prev.phone || user.phone || '',
      email: prev.email || user.email || '',
    }));
  }, [isAuthenticated, user]);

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

  const hasBlockingCartIssues = Boolean(validation?.hasBlockingIssues);
  const safeItems = Array.isArray(items) ? items : [];

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setCustomerInfo((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (isDetailsValidated) {
      setIsDetailsValidated(false);
    }

    setErrors((prevErrors) => {
      if (!prevErrors[name]) {
        return prevErrors;
      }
      const nextErrors = { ...prevErrors };
      delete nextErrors[name];
      return nextErrors;
    });
  };

  const handleDeliveryMethodChange = (nextMethod) => {
    setDeliveryMethod(nextMethod);
    setIsDetailsValidated(false);

    if (nextMethod === 'store_pickup') {
      setErrors((prevErrors) => {
        const nextErrors = { ...prevErrors };
        delete nextErrors.addressLine;
        delete nextErrors.area;
        delete nextErrors.pincode;
        return nextErrors;
      });
    }
  };

  const handleScheduleDateChange = (nextDate) => {
    setSchedule((prev) => ({
      ...prev,
      date: nextDate,
    }));
    setScheduleError('');
    setIsDetailsValidated(false);
  };

  const handleScheduleSlotChange = (nextSlot) => {
    setSchedule((prev) => ({
      ...prev,
      timeSlot: nextSlot,
    }));
    setScheduleError('');
    setIsDetailsValidated(false);
  };

  const handlePaymentMethodChange = (nextPaymentMethod) => {
    setPaymentMethod(nextPaymentMethod);
    setPaymentError('');
    setIsDetailsValidated(false);
  };

  const handleFieldBlur = (event) => {
    const { name } = event.target;
    const message = validateCheckoutCustomerField(name, customerInfo);
    setErrors((prevErrors) => {
      const nextErrors = { ...prevErrors };
      if (message) {
        nextErrors[name] = message;
      } else {
        delete nextErrors[name];
      }
      return nextErrors;
    });
  };

  const validateAndSanitizeCheckout = () => {
    if (hasBlockingCartIssues) {
      showToast({
        type: 'error',
        title: 'Cart Needs Attention',
        message:
          'Please resolve unavailable items in your cart before continuing with checkout.',
      });
      return null;
    }

    const { isValid, errors: validationErrors } =
      validateCheckoutCustomerForm(customerInfo, { deliveryMethod });
    const scheduleValidation = validateCheckoutSchedule(schedule);
    const paymentValidation = validateCheckoutPaymentMethod(paymentMethod);
    setErrors(validationErrors);
    setScheduleError(scheduleValidation.error);
    setPaymentError(paymentValidation.error);

    if (
      !isValid ||
      !scheduleValidation.isValid ||
      !paymentValidation.isValid
    ) {
      setIsDetailsValidated(false);
      setToast(null);
      if (!isValid) {
        focusFirstInvalidField(validationErrors, CHECKOUT_CUSTOMER_FIELD_IDS);
      }
      return null;
    }

    const isStorePickup = deliveryMethod === 'store_pickup';
    const selectedDateMeta = upcomingDates.find(
      (entry) => entry.value === schedule.date,
    );
    const sanitizedContact = {
      fullName: customerInfo.fullName.trim(),
      phone: normalizeIndianPhone(customerInfo.phone),
      email: customerInfo.email.trim(),
    };

    const sanitizedPayload = {
      ...(isStorePickup
        ? {
            ...sanitizedContact,
            deliveryMethod: 'store_pickup',
            pickupLocation: LOCATION_SUMMARY,
          }
        : {
            ...sanitizedContact,
            deliveryMethod: 'home_delivery',
            addressLine: customerInfo.addressLine.trim(),
            area: customerInfo.area.trim(),
            pincode: customerInfo.pincode.replace(/\s+/g, ''),
            landmark: customerInfo.landmark.trim(),
          }),
      schedule: {
        date: schedule.date,
        dateDisplay: selectedDateMeta?.displayLabel || schedule.date,
        timeSlot: schedule.timeSlot,
      },
      paymentMethod: paymentValidation.value,
      pricing,
    };

    setCustomerInfo((prev) => ({
      ...prev,
      ...sanitizedContact,
      ...(isStorePickup
        ? {}
        : {
            addressLine: sanitizedPayload.addressLine,
            area: sanitizedPayload.area,
            pincode: sanitizedPayload.pincode,
            landmark: sanitizedPayload.landmark,
          }),
    }));
    setIsDetailsValidated(true);

    return sanitizedPayload;
  };

  const handleCustomerInfoSubmit = (event) => {
    event.preventDefault();
    const sanitizedPayload = validateAndSanitizeCheckout();
    if (!sanitizedPayload) {
      return;
    }

    if (typeof onSaveCustomerDetails === 'function') {
      onSaveCustomerDetails(sanitizedPayload);
    }

    showToast({
      type: 'success',
      title:
        sanitizedPayload.deliveryMethod === 'store_pickup'
          ? 'Pickup Checkout Details Saved'
          : 'Delivery Checkout Details Saved',
      message: `Saved details for ${sanitizedPayload.fullName} (${getPaymentMethodDisplayLabel(sanitizedPayload.paymentMethod, deliveryMethod)}). Click Place Order in the summary when ready.`,
    });
  };

  const handlePlaceOrder = () => {
    const sanitizedPayload = validateAndSanitizeCheckout();
    if (!sanitizedPayload) {
      return;
    }

    if (typeof onPlaceOrder === 'function') {
      onPlaceOrder(sanitizedPayload);
      return;
    }

    const isStorePickup = sanitizedPayload.deliveryMethod === 'store_pickup';
    const previewOrder = {
      orderId: buildPreviewOrderId(),
      createdAt: new Date().toISOString(),
      customer: isStorePickup
        ? {
            fullName: sanitizedPayload.fullName,
            phone: sanitizedPayload.phone,
            email: sanitizedPayload.email,
          }
        : {
            fullName: sanitizedPayload.fullName,
            phone: sanitizedPayload.phone,
            email: sanitizedPayload.email,
            addressLine: sanitizedPayload.addressLine,
            area: sanitizedPayload.area,
            pincode: sanitizedPayload.pincode,
            landmark: sanitizedPayload.landmark,
          },
      deliveryMethod: sanitizedPayload.deliveryMethod,
      pickupLocation: sanitizedPayload.pickupLocation || '',
      schedule: sanitizedPayload.schedule,
      paymentMethod: sanitizedPayload.paymentMethod,
      paymentStatusLabel: 'Preview — Pending Live Integration',
      items: safeItems.map((item) => ({
        key: item.key || `${item.productId}-${item.weightLabel || ''}`,
        productId: item.productId || item.slug || '',
        slug: item.slug || '',
        name: item.name || 'Artisanal Sweet',
        weightLabel: item.weightLabel || item.variantLabel || '',
        unitPrice: Number(item.unitPrice ?? item.price ?? 0) || 0,
        quantity: Math.max(1, Number(item.quantity) || 1),
        lineSubtotal: calculateItemSubtotal(item),
      })),
      pricing: {
        ...(pricing || {}),
        discountCode: discountRule?.code || '',
      },
      isPreview: true,
    };

    savePreviewOrderToSessionStorage(previewOrder);
    clearCart();
    navigate(CUSTOMER_ROUTES.ORDER_SUCCESS, {
      state: { order: previewOrder },
      replace: true,
    });
  };

  // Cart Guard 1: Empty cart
  if (safeItems.length === 0) {
    return (
      <div className="bg-warm-cream py-12 sm:py-16">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-walnut-brown/70">
              <li>
                <Link
                  to={CUSTOMER_ROUTES.HOME}
                  className="focus-heritage rounded hover:text-walnut-brown"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link
                  to={CUSTOMER_ROUTES.CART}
                  className="focus-heritage rounded hover:text-walnut-brown"
                >
                  Cart
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li className="font-semibold text-walnut-brown">Checkout</li>
            </ol>
          </nav>

          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Add freshly prepared sweets, snacks, or festive boxes to your cart before proceeding to checkout."
            actionLabel="Explore Our Sweets"
            onAction={() => navigate(CUSTOMER_ROUTES.SHOP)}
            secondaryActionLabel="Back to Cart"
            onSecondaryAction={() => navigate(CUSTOMER_ROUTES.CART)}
          />
        </Container>
      </div>
    );
  }

  const selectedDateOption = upcomingDates.find(
    (entry) => entry.value === schedule.date,
  );
  const scheduledDateText = selectedDateOption?.displayLabel || schedule.date;

  return (
    <div className="bg-warm-cream py-8 sm:py-12">
      <Container>
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-walnut-brown/70">
            <li>
              <Link
                to={CUSTOMER_ROUTES.HOME}
                className="focus-heritage rounded hover:text-walnut-brown"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link
                to={CUSTOMER_ROUTES.CART}
                className="focus-heritage rounded hover:text-walnut-brown"
              >
                Cart
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li className="font-semibold text-walnut-brown">Checkout</li>
          </ol>
        </nav>

        {/* Page Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            align="left"
            showDivider={false}
            eyebrow="Complete Your Order &bull; Chunar, Mirzapur"
            title="Checkout"
            subtitle="Enter your contact and delivery location details to prepare your sweet order."
          />

          <Link
            to={CUSTOMER_ROUTES.CART}
            className="focus-heritage inline-flex w-fit items-center gap-1.5 rounded-xl border border-walnut-brown/20 bg-pure-white px-3.5 py-2 text-xs font-semibold text-walnut-brown transition-colors hover:border-sage-green"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Cart</span>
          </Link>
        </div>

        {/* Development Stage Notice */}
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sage-green/35 bg-sage-surface/35 px-4 py-3 text-xs leading-relaxed text-walnut-brown/85">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
            aria-hidden="true"
          />
          <span>
            Complete Checkout UI Preview (Phase 09) &mdash; live server-side
            order persistence and Razorpay verification connect in Phases
            14&ndash;16.
          </span>
        </div>

        {/* Cart Guard 2: Blocking Cart Issues Banner */}
        {hasBlockingCartIssues && (
          <div
            role="alert"
            className="mt-5 flex flex-col gap-4 rounded-2xl border border-orange-red/40 bg-orange-red/8 p-5 text-walnut-brown sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-orange-red"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-sans text-sm font-bold text-orange-red">
                  Cart Items Require Review Before Placing an Order
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-walnut-brown/85">
                  One or more items in your cart are currently unavailable or
                  exceed available stock. Return to your cart to review and
                  update these items before continuing.
                </p>
              </div>
            </div>

            <PrimaryButton
              variant="urgent"
              size="sm"
              onClick={() => navigate(CUSTOMER_ROUTES.CART)}
              className="shrink-0"
            >
              Return to Cart
            </PrimaryButton>
          </div>
        )}

        {/* Main 2-Column Checkout Grid */}
        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Step 1 — Customer Information Form */}
          <div className="space-y-6 lg:col-span-7">
            <section
              aria-labelledby="checkout-customer-info-heading"
              className="surface-card p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-walnut-brown/12 pb-4">
                <div>
                  <p className="eyebrow-label text-sage-green">Step 1 of 4</p>
                  <h2
                    id="checkout-customer-info-heading"
                    className="heading-card mt-1 text-walnut-brown"
                  >
                    Customer Information
                  </h2>
                  <p className="mt-1 text-xs text-walnut-brown/75">
                    Used for kitchen order updates, pickup handoff, or home
                    delivery in Chunar &amp; nearby areas.
                  </p>
                </div>

                {isDetailsValidated ? (
                  <Badge
                    variant="sage"
                    size="sm"
                    icon={
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-sage-green"
                        aria-hidden="true"
                      />
                    }
                  >
                    Details Saved
                  </Badge>
                ) : isAuthenticated && user ? (
                  <Badge variant="amber" size="sm">
                    Prefilled from Account
                  </Badge>
                ) : null}
              </div>

              <form
                onSubmit={handleCustomerInfoSubmit}
                noValidate
                className="mt-6 space-y-5"
              >
                <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    id={CHECKOUT_CUSTOMER_FIELD_IDS.fullName}
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Ananya Verma"
                    value={customerInfo.fullName}
                    onChange={handleFieldChange}
                    onBlur={handleFieldBlur}
                    error={errors.fullName}
                    required
                    leftIcon={<User className="h-4 w-4" />}
                  />

                  <Input
                    label="Mobile Number"
                    id={CHECKOUT_CUSTOMER_FIELD_IDS.phone}
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="10-digit Indian mobile number"
                    value={customerInfo.phone}
                    onChange={handleFieldChange}
                    onBlur={handleFieldBlur}
                    error={errors.phone}
                    helperText="Accepts 10 digits or +91 format"
                    required
                    leftIcon={<Phone className="h-4 w-4" />}
                  />
                </div>

                <Input
                  label="Email (Optional)"
                  id={CHECKOUT_CUSTOMER_FIELD_IDS.email}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com (for digital receipt)"
                  value={customerInfo.email}
                  onChange={handleFieldChange}
                  onBlur={handleFieldBlur}
                  error={errors.email}
                  helperText="Optional — receive order receipt & tracking link via email"
                  leftIcon={<Mail className="h-4 w-4" />}
                />

                {deliveryMethod === 'store_pickup' ? (
                  <div className="rounded-2xl border border-sage-green/45 bg-sage-surface/25 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-walnut-brown text-amber-glow">
                          <Store className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-sans text-sm font-bold text-walnut-brown">
                              Store Pickup Selected
                            </p>
                            <Badge variant="sage" size="sm">
                              Free Pickup
                            </Badge>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-walnut-brown/85">
                            Collect your order directly from Ramesh Sweet Shop:{' '}
                            <span className="font-semibold">
                              {LOCATION_SUMMARY}
                            </span>
                            . Exact pickup timings await owner confirmation.
                          </p>
                        </div>
                      </div>

                      <SecondaryButton
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleDeliveryMethodChange('home_delivery')
                        }
                      >
                        Switch to Home Delivery
                      </SecondaryButton>
                    </div>
                  </div>
                ) : (
                  <>
                    <Input
                      label="Street Address / House No."
                      id={CHECKOUT_CUSTOMER_FIELD_IDS.addressLine}
                      name="addressLine"
                      type="text"
                      autoComplete="street-address"
                      placeholder="House no., gali, building, or market shop"
                      value={customerInfo.addressLine}
                      onChange={handleFieldChange}
                      onBlur={handleFieldBlur}
                      error={errors.addressLine}
                      required
                      leftIcon={<MapPin className="h-4 w-4" />}
                    />

                    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                      <Input
                        label="Area / Locality"
                        id={CHECKOUT_CUSTOMER_FIELD_IDS.area}
                        name="area"
                        type="text"
                        placeholder="e.g. Near Chunar Tehsil / Kachari"
                        value={customerInfo.area}
                        onChange={handleFieldChange}
                        onBlur={handleFieldBlur}
                        error={errors.area}
                        required
                        leftIcon={<Navigation className="h-4 w-4" />}
                      />

                      <Input
                        label="Pincode"
                        id={CHECKOUT_CUSTOMER_FIELD_IDS.pincode}
                        name="pincode"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        autoComplete="postal-code"
                        placeholder="6-digit Indian pincode"
                        value={customerInfo.pincode}
                        onChange={handleFieldChange}
                        onBlur={handleFieldBlur}
                        error={errors.pincode}
                        required
                      />
                    </div>

                    <Input
                      label="Landmark (Optional)"
                      id="checkout-landmark"
                      name="landmark"
                      type="text"
                      placeholder="e.g. Opposite SBI Branch / Temple"
                      value={customerInfo.landmark}
                      onChange={handleFieldChange}
                    />
                  </>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-walnut-brown/12 pt-5">
                  <SecondaryButton
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(CUSTOMER_ROUTES.CART)}
                  >
                    Edit Cart Items
                  </SecondaryButton>

                  <PrimaryButton
                    type="submit"
                    variant="moss"
                    size="md"
                    disabled={hasBlockingCartIssues}
                  >
                    Validate &amp; Save Details
                  </PrimaryButton>
                </div>
              </form>
            </section>

            {/* Step 2: Delivery Method Selection */}
            <section
              aria-labelledby="checkout-delivery-method-heading"
              className="surface-card p-6 sm:p-8"
            >
              <div className="border-b border-walnut-brown/12 pb-4">
                <p className="eyebrow-label text-sage-green">Step 2 of 4</p>
                <h2
                  id="checkout-delivery-method-heading"
                  className="heading-card mt-1 text-walnut-brown"
                >
                  Delivery Method
                </h2>
                <p className="mt-1 text-xs text-walnut-brown/75">
                  Choose whether you would like doorstep delivery in Chunar or
                  free Store Pickup at our shop.
                </p>
              </div>

              <div className="mt-5">
                <DeliveryMethodSelector
                  value={deliveryMethod}
                  onChange={handleDeliveryMethodChange}
                />
              </div>
            </section>

            {/* Step 3: Preferred Delivery / Pickup Schedule */}
            <section
              aria-labelledby="checkout-schedule-heading"
              className="surface-card p-6 sm:p-8"
            >
              <div className="border-b border-walnut-brown/12 pb-4">
                <p className="eyebrow-label text-sage-green">Step 3 of 4</p>
                <h2
                  id="checkout-schedule-heading"
                  className="heading-card mt-1 text-walnut-brown"
                >
                  {deliveryMethod === 'store_pickup'
                    ? 'Preferred Pickup Date & Slot'
                    : 'Preferred Delivery Date & Slot'}
                </h2>
                <p className="mt-1 text-xs text-walnut-brown/75">
                  {deliveryMethod === 'store_pickup'
                    ? 'Choose when you would like to collect your fresh sweet box from our Chunar shop.'
                    : 'Choose your preferred date and time window for home delivery in Chunar.'}
                </p>
              </div>

              <div className="mt-5">
                <DeliveryScheduleSelector
                  deliveryMethod={deliveryMethod}
                  selectedDate={schedule.date}
                  selectedSlot={schedule.timeSlot}
                  availableDates={upcomingDates}
                  onDateChange={handleScheduleDateChange}
                  onSlotChange={handleScheduleSlotChange}
                  error={scheduleError}
                />
              </div>
            </section>

            {/* Step 4: Payment Method Selection */}
            <section
              aria-labelledby="checkout-payment-method-heading"
              className="surface-card p-6 sm:p-8"
            >
              <div className="border-b border-walnut-brown/12 pb-4">
                <p className="eyebrow-label text-sage-green">Step 4 of 4</p>
                <h2
                  id="checkout-payment-method-heading"
                  className="heading-card mt-1 text-walnut-brown"
                >
                  Payment Method
                </h2>
                <p className="mt-1 text-xs text-walnut-brown/75">
                  Choose Cash on Delivery or Online Payment to complete your
                  order setup.
                </p>
              </div>

              <div className="mt-5">
                <PaymentMethodSelector
                  value={paymentMethod}
                  onChange={handlePaymentMethodChange}
                  deliveryMethod={deliveryMethod}
                  error={paymentError}
                />
              </div>
            </section>
          </div>

          {/* Right Column: Dedicated Sticky Order Summary Component */}
          <CheckoutOrderSummary
            items={safeItems}
            pricing={pricing}
            deliveryMethod={deliveryMethod}
            schedule={{
              ...schedule,
              dateDisplay: scheduledDateText,
            }}
            paymentMethod={paymentMethod}
            discountRule={discountRule}
            onClearPromo={clearDiscount}
            hasBlockingIssues={hasBlockingCartIssues}
            onPlaceOrder={handlePlaceOrder}
            className="lg:col-span-5"
          />
        </div>
      </Container>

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

export default CheckoutPage;
