import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ClipboardList,
  Info,
  LogOut,
  Mail,
  MapPin,
  PackageSearch,
  Pencil,
  Phone,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import {
  Badge,
  Container,
  EmptyState,
  Input,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeading,
  ToastNotification,
} from '../../components/index.js';
import { CartContext } from '../../context/CartContext.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import {
  focusFirstInvalidField,
  normalizeIndianPhone,
  validateAddressField,
  validateAddressForm,
  validateProfileField,
  validateProfileForm,
} from '../../utils/authValidation.js';

const ACCOUNT_TABS = [
  {
    key: 'profile',
    label: 'Profile',
    description: 'Contact details & account info',
    icon: User,
  },
  {
    key: 'addresses',
    label: 'Saved Addresses',
    description: 'Chunar delivery locations',
    icon: MapPin,
  },
  {
    key: 'orders',
    label: 'Order History',
    description: 'Past boxes & order status',
    icon: ClipboardList,
  },
];

const ADDRESS_LABEL_PRESETS = ['Home', 'Work', 'Family'];

const PROFILE_FIELD_IDS = {
  fullName: 'account-profile-full-name',
  phone: 'account-profile-phone',
  email: 'account-profile-email',
};

const ADDRESS_FIELD_IDS = {
  label: 'address-label',
  recipientName: 'address-recipient-name',
  phone: 'address-phone',
  addressLine: 'address-line',
  area: 'address-area',
  pincode: 'address-pincode',
};

const INITIAL_PREVIEW_ADDRESSES = [
  {
    id: 'preview-addr-1',
    label: 'Home',
    recipientName: 'Ramesh Shop Guest',
    phone: '9876543210',
    addressLine: 'House No. 14, Ward 3, Near Purana Bazar',
    area: 'Chunar',
    pincode: '231304',
    landmark: 'Near Chunar Tehsil Road',
    isDefault: true,
  },
  {
    id: 'preview-addr-2',
    label: 'Work',
    recipientName: 'Ramesh Shop Guest',
    phone: '9123456789',
    addressLine: 'Shop 4, Kachari Market Complex',
    area: 'Station Road, Chunar',
    pincode: '231304',
    landmark: 'Opposite Tehsil Gate',
    isDefault: false,
  },
];

const EMPTY_ADDRESS_FORM = {
  label: 'Home',
  recipientName: '',
  phone: '',
  addressLine: '',
  area: '',
  pincode: '',
  landmark: '',
  isDefault: false,
};

function resolveInitialTab(requestedTab) {
  const normalized = String(requestedTab || '').trim().toLowerCase();
  return ACCOUNT_TABS.some((tab) => tab.key === normalized)
    ? normalized
    : 'profile';
}

function createNextAddressId() {
  return `addr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Customer Account Page (/account).
 * Provides Profile editing, Saved Addresses management UI, and Order History
 * preview prior to global AuthContext (08.5) and backend API integration (12/16).
 */
export function AccountPage({
  initialTab,
  initialProfile = {
    fullName: '',
    phone: '',
    email: '',
  },
  initialAddresses = INITIAL_PREVIEW_ADDRESSES,
  orders = [],
}) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout, updateProfile } = useAuth();
  const cartContext = useContext(CartContext);
  const cartItemsCount = cartContext?.totalItemsCount ?? 0;

  const queryTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(() =>
    resolveInitialTab(initialTab || queryTab),
  );

  // Profile tab state (synced with AuthContext user when signed in)
  const [profileForm, setProfileForm] = useState(() => ({
    fullName: user?.fullName || initialProfile.fullName || '',
    phone: user?.phone || initialProfile.phone || '',
    email: user?.email || initialProfile.email || '',
  }));
  const [savedProfileSnapshot, setSavedProfileSnapshot] = useState(() => ({
    fullName: user?.fullName || initialProfile.fullName || '',
    phone: user?.phone || initialProfile.phone || '',
    email: user?.email || initialProfile.email || '',
  }));
  const [profileErrors, setProfileErrors] = useState({});

  // Saved Addresses tab state
  const [addresses, setAddresses] = useState(() =>
    Array.isArray(initialAddresses) ? initialAddresses : [],
  );
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS_FORM);
  const [addressErrors, setAddressErrors] = useState({});

  // Toast feedback state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    document.title = 'My Account | Ramesh Sweet Shop — Chunar, Mirzapur';

    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (queryTab) {
      setActiveTab(resolveInitialTab(queryTab));
    }
  }, [queryTab]);

  useEffect(() => {
    if (!user) {
      return;
    }
    const synced = {
      fullName: user.fullName || '',
      phone: user.phone || '',
      email: user.email || '',
    };
    setProfileForm(synced);
    setSavedProfileSnapshot(synced);
  }, [user]);

  const showToast = (nextToast) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({
      id: Date.now(),
      ...nextToast,
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const handleTabSelect = (tabKey) => {
    const resolved = resolveInitialTab(tabKey);
    setActiveTab(resolved);
    const nextParams = new URLSearchParams(searchParams);
    if (resolved === 'profile') {
      nextParams.delete('tab');
    } else {
      nextParams.set('tab', resolved);
    }
    setSearchParams(nextParams, { replace: true });
  };

  // Profile handlers
  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setProfileErrors((prevErrors) => {
      if (!prevErrors[name]) {
        return prevErrors;
      }
      const nextErrors = { ...prevErrors };
      delete nextErrors[name];
      return nextErrors;
    });
  };

  const handleProfileBlur = (event) => {
    const { name } = event.target;
    const message = validateProfileField(name, profileForm);
    setProfileErrors((prevErrors) => {
      const nextErrors = { ...prevErrors };
      if (message) {
        nextErrors[name] = message;
      } else {
        delete nextErrors[name];
      }
      return nextErrors;
    });
  };

  const handleProfileSubmit = (event) => {
    event.preventDefault();
    const { isValid, errors } = validateProfileForm(profileForm);
    setProfileErrors(errors);

    if (!isValid) {
      focusFirstInvalidField(errors, PROFILE_FIELD_IDS);
      return;
    }

    const cleanedProfile = {
      fullName: profileForm.fullName.trim(),
      phone: normalizeIndianPhone(profileForm.phone),
      email: profileForm.email.trim(),
    };
    setProfileForm(cleanedProfile);
    setSavedProfileSnapshot(cleanedProfile);
    updateProfile(cleanedProfile);

    showToast({
      type: 'success',
      title: 'Profile Changes Saved',
      message: `Updated details for ${cleanedProfile.fullName}. Live server profile sync connects in Phases 12 & 16.`,
    });
  };

  const handleSignOut = () => {
    logout();
    navigate(CUSTOMER_ROUTES.HOME, { replace: true });
  };

  // Address modal handlers
  const handleOpenAddAddressModal = () => {
    setEditingAddressId(null);
    setAddressErrors({});
    setAddressForm({
      ...EMPTY_ADDRESS_FORM,
      recipientName: savedProfileSnapshot.fullName || '',
      phone: savedProfileSnapshot.phone || '',
      isDefault: addresses.length === 0,
    });
    setIsAddressModalOpen(true);
  };

  const handleOpenEditAddressModal = (address) => {
    setEditingAddressId(address.id);
    setAddressErrors({});
    setAddressForm({
      label: address.label || 'Home',
      recipientName: address.recipientName || '',
      phone: address.phone || '',
      addressLine: address.addressLine || '',
      area: address.area || '',
      pincode: address.pincode || '',
      landmark: address.landmark || '',
      isDefault: Boolean(address.isDefault),
    });
    setIsAddressModalOpen(true);
  };

  const handleCloseAddressModal = () => {
    setAddressErrors({});
    setIsAddressModalOpen(false);
  };

  const handleAddressFieldChange = (event) => {
    const { name, type, value, checked } = event.target;
    setAddressForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (type !== 'checkbox') {
      setAddressErrors((prevErrors) => {
        if (!prevErrors[name]) {
          return prevErrors;
        }
        const nextErrors = { ...prevErrors };
        delete nextErrors[name];
        return nextErrors;
      });
    }
  };

  const handleAddressFieldBlur = (event) => {
    const { name } = event.target;
    const message = validateAddressField(name, addressForm);
    setAddressErrors((prevErrors) => {
      const nextErrors = { ...prevErrors };
      if (message) {
        nextErrors[name] = message;
      } else {
        delete nextErrors[name];
      }
      return nextErrors;
    });
  };

  const handleAddressSubmit = (event) => {
    event.preventDefault();
    const { isValid, errors } = validateAddressForm(addressForm);
    setAddressErrors(errors);

    if (!isValid) {
      focusFirstInvalidField(errors, ADDRESS_FIELD_IDS);
      return;
    }

    const sanitizedAddress = {
      id: editingAddressId || createNextAddressId(),
      label: addressForm.label.trim(),
      recipientName: addressForm.recipientName.trim(),
      phone: normalizeIndianPhone(addressForm.phone),
      addressLine: addressForm.addressLine.trim(),
      area: addressForm.area.trim(),
      pincode: addressForm.pincode.replace(/\s+/g, ''),
      landmark: addressForm.landmark.trim(),
      isDefault: Boolean(addressForm.isDefault),
    };

    setAddresses((prevAddresses) => {
      let updatedList;
      if (editingAddressId) {
        updatedList = prevAddresses.map((item) =>
          item.id === editingAddressId ? sanitizedAddress : item,
        );
      } else {
        updatedList = [...prevAddresses, sanitizedAddress];
      }

      if (sanitizedAddress.isDefault) {
        return updatedList.map((item) => ({
          ...item,
          isDefault: item.id === sanitizedAddress.id,
        }));
      }

      const hasAnyDefault = updatedList.some((item) => item.isDefault);
      if (!hasAnyDefault && updatedList.length > 0) {
        return updatedList.map((item, idx) => ({
          ...item,
          isDefault: idx === 0,
        }));
      }

      return updatedList;
    });

    setIsAddressModalOpen(false);
    showToast({
      type: 'success',
      title: editingAddressId ? 'Address Updated' : 'Address Added',
      message: `${sanitizedAddress.label} delivery address saved for ${sanitizedAddress.area}.`,
    });
  };

  const handleSetDefaultAddress = (addressId) => {
    const targetAddress = addresses.find((item) => item.id === addressId);
    setAddresses((prevAddresses) =>
      prevAddresses.map((item) => ({
        ...item,
        isDefault: item.id === addressId,
      })),
    );

    if (targetAddress) {
      showToast({
        type: 'success',
        title: 'Default Address Updated',
        message: `${targetAddress.label} is now set as your default delivery address.`,
      });
    }
  };

  const handleDeleteAddress = (addressId) => {
    const targetAddress = addresses.find((item) => item.id === addressId);
    setAddresses((prevAddresses) => {
      const remaining = prevAddresses.filter((item) => item.id !== addressId);
      if (remaining.length > 0 && !remaining.some((item) => item.isDefault)) {
        return remaining.map((item, idx) => ({
          ...item,
          isDefault: idx === 0,
        }));
      }
      return remaining;
    });

    if (targetAddress) {
      showToast({
        type: 'info',
        title: 'Address Removed',
        message: `Removed "${targetAddress.label}" from your saved delivery addresses.`,
      });
    }
  };

  const accountGreeting = savedProfileSnapshot.fullName
    ? `Welcome back, ${savedProfileSnapshot.fullName}`
    : 'Manage Your Customer Account';

  const safeOrdersList = Array.isArray(orders) ? orders : [];

  return (
    <div className="bg-warm-cream py-8 sm:py-12">
      <Container>
        {/* Warm Heritage Header & Quick Stats Overview */}
        <section className="surface-card overflow-hidden border border-walnut-brown/12">
          <div className="bg-sage-surface/35 px-6 py-6 sm:px-8 sm:py-7">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <p className="eyebrow-label text-sage-green">
                  Ramesh Sweet Shop &bull; Chunar, Mirzapur
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="heading-section text-walnut-brown">
                    My Account
                  </h1>
                  <Badge variant="amber" size="sm">
                    UI Preview
                  </Badge>
                </div>
                <p className="body-default max-w-2xl text-walnut-brown/80">
                  {accountGreeting}. Manage your profile details, Chunar
                  delivery addresses, and sweet order history from one place.
                </p>
              </div>

              {/* Quick Stats Pills */}
              <div
                aria-label="Account summary metrics"
                className="flex flex-wrap items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => handleTabSelect('addresses')}
                  className="focus-heritage inline-flex cursor-pointer items-center gap-2 rounded-xl border border-walnut-brown/15 bg-pure-white px-3.5 py-2 text-xs font-semibold text-walnut-brown shadow-2xs transition-colors hover:border-sage-green"
                >
                  <MapPin
                    className="h-3.5 w-3.5 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>Saved Addresses:</span>
                  <span className="rounded-full bg-sage-surface/65 px-2 py-0.5 tabular-nums text-walnut-brown">
                    {addresses.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTabSelect('orders')}
                  className="focus-heritage inline-flex cursor-pointer items-center gap-2 rounded-xl border border-walnut-brown/15 bg-pure-white px-3.5 py-2 text-xs font-semibold text-walnut-brown shadow-2xs transition-colors hover:border-sage-green"
                >
                  <ClipboardList
                    className="h-3.5 w-3.5 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>Orders:</span>
                  <span className="rounded-full bg-sage-surface/65 px-2 py-0.5 tabular-nums text-walnut-brown">
                    {safeOrdersList.length}
                  </span>
                </button>

                <Link
                  to={CUSTOMER_ROUTES.CART}
                  className="focus-heritage inline-flex items-center gap-2 rounded-xl border border-walnut-brown/15 bg-pure-white px-3.5 py-2 text-xs font-semibold text-walnut-brown shadow-2xs transition-colors hover:border-sage-green"
                >
                  <ShoppingBag
                    className="h-3.5 w-3.5 text-sage-green"
                    aria-hidden="true"
                  />
                  <span>Cart Items:</span>
                  <span className="rounded-full bg-amber-glow px-2 py-0.5 tabular-nums text-walnut-brown">
                    {cartItemsCount}
                  </span>
                </Link>

                <SecondaryButton
                  variant="outline"
                  size="sm"
                  onClick={handleSignOut}
                  leftIcon={<LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
                  className="border-orange-red/35 text-orange-red hover:border-orange-red hover:bg-orange-red/10"
                >
                  Sign Out
                </SecondaryButton>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 border-t border-walnut-brown/12 bg-pure-white px-6 py-3 text-xs leading-relaxed text-walnut-brown/80 sm:px-8">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
              aria-hidden="true"
            />
            <span>
              Global <code>AuthContext</code> session preview active &mdash;
              live MongoDB profile, saved address &amp; order synchronization
              connect in Phases 12 &amp; 16.
            </span>
          </div>
        </section>

        {/* Responsive Mobile / Tablet Horizontal Tab Switcher */}
        <div
          role="tablist"
          aria-label="Customer account sections"
          className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:hidden"
        >
          {ACCOUNT_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                id={`mobile-tab-${tab.key}`}
                aria-selected={isActive}
                aria-controls={`account-panel-${tab.key}`}
                onClick={() => handleTabSelect(tab.key)}
                className={`focus-heritage inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border-walnut-brown bg-walnut-brown text-pure-white shadow-xs'
                    : 'border-walnut-brown/15 bg-pure-white text-walnut-brown hover:border-sage-green hover:bg-sage-surface/25'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.key === 'addresses' && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      isActive
                        ? 'bg-amber-glow text-walnut-brown'
                        : 'bg-warm-cream text-walnut-brown'
                    }`}
                  >
                    {addresses.length}
                  </span>
                )}
                {tab.key === 'orders' && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      isActive
                        ? 'bg-amber-glow text-walnut-brown'
                        : 'bg-warm-cream text-walnut-brown'
                    }`}
                  >
                    {safeOrdersList.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop 2-Column Account Shell */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-12 lg:items-start">
          {/* Desktop Sidebar Navigation */}
          <aside className="hidden space-y-4 lg:sticky lg:top-28 lg:col-span-4 lg:block">
            <nav
              role="tablist"
              aria-label="Account sections navigation"
              aria-orientation="vertical"
              className="surface-card space-y-1.5 p-3"
            >
              {ACCOUNT_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;

                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    id={`desktop-tab-${tab.key}`}
                    aria-selected={isActive}
                    aria-controls={`account-panel-${tab.key}`}
                    onClick={() => handleTabSelect(tab.key)}
                    className={`focus-heritage flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-colors ${
                      isActive
                        ? 'bg-walnut-brown text-pure-white shadow-xs'
                        : 'text-walnut-brown hover:bg-sage-surface/35'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          isActive
                            ? 'bg-pure-white/15 text-amber-glow'
                            : 'bg-warm-cream text-sage-green'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-sans text-sm font-semibold">
                          {tab.label}
                        </span>
                        <span
                          className={`block truncate text-xs ${
                            isActive
                              ? 'text-warm-cream/80'
                              : 'text-walnut-brown/65'
                          }`}
                        >
                          {tab.description}
                        </span>
                      </span>
                    </span>

                    {tab.key === 'addresses' && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                          isActive
                            ? 'bg-amber-glow text-walnut-brown'
                            : 'bg-sage-surface/65 text-walnut-brown'
                        }`}
                      >
                        {addresses.length}
                      </span>
                    )}
                    {tab.key === 'orders' && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                          isActive
                            ? 'bg-amber-glow text-walnut-brown'
                            : 'bg-sage-surface/65 text-walnut-brown'
                        }`}
                      >
                        {safeOrdersList.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="surface-card space-y-3 p-5">
              <p className="eyebrow-label text-sage-green">Quick Actions</p>
              <p className="text-xs leading-relaxed text-walnut-brown/75">
                Looking to send a festive mithai box in Chunar or check live
                preparation status?
              </p>
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  to={CUSTOMER_ROUTES.SHOP}
                  className="focus-heritage inline-flex items-center justify-between rounded-xl border border-walnut-brown/15 bg-warm-cream/55 px-3.5 py-2.5 text-xs font-semibold text-walnut-brown transition-colors hover:border-sage-green"
                >
                  <span>Browse Sweet Catalogue</span>
                  <ShoppingBag
                    className="h-3.5 w-3.5 text-sage-green"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  to={CUSTOMER_ROUTES.TRACK_ORDER}
                  className="focus-heritage inline-flex items-center justify-between rounded-xl border border-walnut-brown/15 bg-warm-cream/55 px-3.5 py-2.5 text-xs font-semibold text-walnut-brown transition-colors hover:border-sage-green"
                >
                  <span>Track an Order</span>
                  <PackageSearch
                    className="h-3.5 w-3.5 text-sage-green"
                    aria-hidden="true"
                  />
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="focus-heritage inline-flex cursor-pointer items-center justify-between rounded-xl border border-orange-red/30 bg-pure-white px-3.5 py-2.5 text-xs font-semibold text-orange-red transition-colors hover:bg-orange-red/8"
                >
                  <span>Sign Out</span>
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>

          {/* Main Tab Content Area */}
          <main className="lg:col-span-8">
            {/* TAB 1: PROFILE DETAILS */}
            {activeTab === 'profile' && (
              <section
                id="account-panel-profile"
                role="tabpanel"
                aria-labelledby="desktop-tab-profile"
                className="surface-card p-6 sm:p-8"
              >
                <SectionHeading
                  align="left"
                  showDivider={false}
                  eyebrow="Account Information"
                  title="Profile Details"
                  subtitle="Keep your name, mobile number, and email up to date for smooth order confirmations and delivery coordination in Chunar."
                />

                <form
                  onSubmit={handleProfileSubmit}
                  noValidate
                  className="mt-6 space-y-5"
                >
                  <Input
                    label="Full Name"
                    id={PROFILE_FIELD_IDS.fullName}
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Ananya Verma"
                    value={profileForm.fullName}
                    onChange={handleProfileChange}
                    onBlur={handleProfileBlur}
                    error={profileErrors.fullName}
                    required
                    leftIcon={<User className="h-4 w-4" />}
                  />

                  <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                    <Input
                      label="Mobile Number"
                      id={PROFILE_FIELD_IDS.phone}
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="10-digit mobile (e.g. 9876543210)"
                      value={profileForm.phone}
                      onChange={handleProfileChange}
                      onBlur={handleProfileBlur}
                      error={profileErrors.phone}
                      helperText="Accepts 10 digits or +91 format"
                      required
                      leftIcon={<Phone className="h-4 w-4" />}
                    />

                    <Input
                      label="Email"
                      id={PROFILE_FIELD_IDS.email}
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={profileForm.email}
                      onChange={handleProfileChange}
                      onBlur={handleProfileBlur}
                      error={profileErrors.email}
                      required
                      leftIcon={<Mail className="h-4 w-4" />}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-walnut-brown/12 pt-5">
                    <p className="text-xs text-walnut-brown/70">
                      Need a fresh account session preview?{' '}
                      <Link
                        to={CUSTOMER_ROUTES.LOGIN}
                        className="focus-heritage rounded font-semibold text-sage-green underline-offset-4 hover:text-walnut-brown hover:underline"
                      >
                        Go to Login
                      </Link>
                    </p>

                    <PrimaryButton type="submit" variant="moss" size="md">
                      Save Changes
                    </PrimaryButton>
                  </div>
                </form>
              </section>
            )}

            {/* TAB 2: SAVED ADDRESSES */}
            {activeTab === 'addresses' && (
              <section
                id="account-panel-addresses"
                role="tabpanel"
                aria-labelledby="desktop-tab-addresses"
                className="surface-card p-6 sm:p-8"
              >
                <div className="flex flex-col gap-4 border-b border-walnut-brown/12 pb-5 sm:flex-row sm:items-end sm:justify-between">
                  <SectionHeading
                    align="left"
                    showDivider={false}
                    eyebrow="Delivery Book"
                    title="Delivery Addresses"
                    subtitle="Manage your saved delivery locations for faster checkout across Chunar & nearby areas."
                  />

                  <PrimaryButton
                    variant="moss"
                    size="sm"
                    onClick={handleOpenAddAddressModal}
                    leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  >
                    Add New Address
                  </PrimaryButton>
                </div>

                {addresses.length === 0 ? (
                  <div className="mt-6">
                    <EmptyState
                      icon={MapPin}
                      title="No saved addresses yet"
                      description="Save your home, shop, or family delivery address in Chunar to speed up future sweet orders."
                      actionLabel="Add New Address"
                      onAction={handleOpenAddAddressModal}
                    />
                  </div>
                ) : (
                  <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {addresses.map((address) => (
                      <article
                        key={address.id}
                        className={`flex flex-col rounded-2xl border bg-pure-white p-5 transition-shadow hover:shadow-sm ${
                          address.isDefault
                            ? 'border-sage-green ring-1 ring-sage-green/35'
                            : 'border-walnut-brown/15'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="cream" size="sm">
                              {address.label}
                            </Badge>
                            {address.isDefault && (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-green/50 bg-sage-surface/65 px-2.5 py-0.5 text-[11px] font-semibold text-walnut-brown">
                                <CheckCircle2
                                  className="h-3.5 w-3.5 text-sage-green"
                                  aria-hidden="true"
                                />
                                <span>Default</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-3.5 space-y-1.5 text-sm text-walnut-brown">
                          <p className="font-semibold text-walnut-brown">
                            {address.recipientName}
                          </p>
                          <p className="leading-relaxed text-walnut-brown/80">
                            {address.addressLine}
                          </p>
                          <p className="text-walnut-brown/80">
                            {address.area}, Uttar Pradesh &ndash;{' '}
                            <span className="font-semibold tabular-nums">
                              {address.pincode}
                            </span>
                          </p>
                          {address.landmark && (
                            <p className="text-xs text-walnut-brown/70">
                              Landmark: {address.landmark}
                            </p>
                          )}
                          <p className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-walnut-brown/85">
                            <Phone
                              className="h-3.5 w-3.5 text-sage-green"
                              aria-hidden="true"
                            />
                            <span className="tabular-nums">
                              +91 {address.phone}
                            </span>
                          </p>
                        </div>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-walnut-brown/10 pt-4 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <SecondaryButton
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenEditAddressModal(address)}
                              leftIcon={
                                <Pencil
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              }
                            >
                              Edit
                            </SecondaryButton>

                            {!address.isDefault && (
                              <SecondaryButton
                                variant="sage"
                                size="sm"
                                onClick={() =>
                                  handleSetDefaultAddress(address.id)
                                }
                                leftIcon={
                                  <Star
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                }
                              >
                                Set as Default
                              </SecondaryButton>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(address.id)}
                            aria-label={`Delete ${address.label} address`}
                            className="focus-heritage inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-orange-red transition-colors hover:bg-orange-red/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* TAB 3: ORDER HISTORY */}
            {activeTab === 'orders' && (
              <section
                id="account-panel-orders"
                role="tabpanel"
                aria-labelledby="desktop-tab-orders"
                className="surface-card p-6 sm:p-8"
              >
                <SectionHeading
                  align="left"
                  showDivider={false}
                  eyebrow="Order Archive"
                  title="Previous Orders"
                  subtitle="View your sweet orders placed with Ramesh Sweet Shop or track an active order reference."
                />

                <div className="mt-6">
                  {safeOrdersList.length === 0 ? (
                    <EmptyState
                      icon={PackageSearch}
                      title="No orders placed yet"
                      description="Once you place an order with your Ramesh Sweet Shop account, live status updates and order receipts will appear right here."
                      actionLabel="Explore Our Sweets"
                      onAction={() => navigate(CUSTOMER_ROUTES.SHOP)}
                      secondaryActionLabel="Track an Order"
                      onSecondaryAction={() =>
                        navigate(CUSTOMER_ROUTES.TRACK_ORDER)
                      }
                      className="border-dashed border-walnut-brown/20 bg-warm-cream/40 shadow-none"
                    />
                  ) : (
                    <div className="space-y-3">
                      {safeOrdersList.map((order) => (
                        <div
                          key={order.id || order.orderNumber}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-walnut-brown/15 bg-pure-white p-4"
                        >
                          <div>
                            <p className="text-sm font-semibold text-walnut-brown">
                              Order #{order.orderNumber || order.id}
                            </p>
                            {order.status && (
                              <p className="mt-0.5 text-xs text-walnut-brown/75">
                                Status: {order.status}
                              </p>
                            )}
                          </div>
                          <Link
                            to={CUSTOMER_ROUTES.MY_ORDERS}
                            className="focus-heritage rounded-lg border border-walnut-brown/20 px-3 py-1.5 text-xs font-semibold text-walnut-brown hover:border-sage-green"
                          >
                            View Details
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}
          </main>
        </div>
      </Container>

      {/* Add / Edit Saved Address Modal */}
      <Modal
        isOpen={isAddressModalOpen}
        onClose={handleCloseAddressModal}
        title={editingAddressId ? 'Edit Delivery Address' : 'Add New Address'}
        subtitle="Enter delivery recipient and Chunar locality details."
        size="md"
        footer={
          <>
            <SecondaryButton
              variant="outline"
              size="sm"
              onClick={handleCloseAddressModal}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              form="account-address-form"
              variant="moss"
              size="sm"
            >
              {editingAddressId ? 'Update Address' : 'Save Address'}
            </PrimaryButton>
          </>
        }
      >
        <form
          id="account-address-form"
          onSubmit={handleAddressSubmit}
          noValidate
          className="space-y-4"
        >
          {/* Address Label Quick Chips */}
          <div>
            <p className="mb-1.5 text-xs font-medium text-walnut-brown/75">
              Quick Label Presets
            </p>
            <div className="flex flex-wrap gap-2">
              {ADDRESS_LABEL_PRESETS.map((preset) => {
                const isSelected =
                  addressForm.label.trim().toLowerCase() ===
                  preset.toLowerCase();
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAddressForm((prev) => ({
                        ...prev,
                        label: preset,
                      }));
                      setAddressErrors((prevErrors) => {
                        if (!prevErrors.label) return prevErrors;
                        const next = { ...prevErrors };
                        delete next.label;
                        return next;
                      });
                    }}
                    className={`focus-heritage cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'border-sage-green bg-sage-surface/65 text-walnut-brown'
                        : 'border-walnut-brown/20 bg-pure-white text-walnut-brown/75 hover:border-sage-green'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <Input
              label="Address Label"
              id={ADDRESS_FIELD_IDS.label}
              name="label"
              type="text"
              placeholder="e.g. Home, Work"
              value={addressForm.label}
              onChange={handleAddressFieldChange}
              onBlur={handleAddressFieldBlur}
              error={addressErrors.label}
              required
            />

            <Input
              label="Recipient Name"
              id={ADDRESS_FIELD_IDS.recipientName}
              name="recipientName"
              type="text"
              autoComplete="name"
              placeholder="Full name of receiver"
              value={addressForm.recipientName}
              onChange={handleAddressFieldChange}
              onBlur={handleAddressFieldBlur}
              error={addressErrors.recipientName}
              required
            />
          </div>

          <Input
            label="Mobile Number"
            id={ADDRESS_FIELD_IDS.phone}
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="10-digit Indian mobile number"
            value={addressForm.phone}
            onChange={handleAddressFieldChange}
            onBlur={handleAddressFieldBlur}
            error={addressErrors.phone}
            helperText="Accepts 10 digits or +91 format"
            required
          />

          <Input
            label="Address Line"
            id={ADDRESS_FIELD_IDS.addressLine}
            name="addressLine"
            type="text"
            autoComplete="street-address"
            placeholder="House no., street, gali, or market name"
            value={addressForm.addressLine}
            onChange={handleAddressFieldChange}
            onBlur={handleAddressFieldBlur}
            error={addressErrors.addressLine}
            required
          />

          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <Input
              label="Area / Locality"
              id={ADDRESS_FIELD_IDS.area}
              name="area"
              type="text"
              placeholder="e.g. Station Road, Chunar"
              value={addressForm.area}
              onChange={handleAddressFieldChange}
              onBlur={handleAddressFieldBlur}
              error={addressErrors.area}
              required
            />

            <Input
              label="Pincode"
              id={ADDRESS_FIELD_IDS.pincode}
              name="pincode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              placeholder="6-digit Indian pincode"
              value={addressForm.pincode}
              onChange={handleAddressFieldChange}
              onBlur={handleAddressFieldBlur}
              error={addressErrors.pincode}
              required
            />
          </div>

          <Input
            label="Landmark (Optional)"
            id="address-landmark"
            name="landmark"
            type="text"
            placeholder="e.g. Near Tehsil Gate / Temple"
            value={addressForm.landmark}
            onChange={handleAddressFieldChange}
          />

          <label
            htmlFor="address-is-default"
            className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm text-walnut-brown/85 select-none"
          >
            <input
              id="address-is-default"
              name="isDefault"
              type="checkbox"
              checked={addressForm.isDefault}
              onChange={handleAddressFieldChange}
              className="focus-heritage h-4 w-4 cursor-pointer rounded border-walnut-brown/30 accent-sage-green"
            />
            <span>Set as default delivery address</span>
          </label>
        </form>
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

export default AccountPage;
