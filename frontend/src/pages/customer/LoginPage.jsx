import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Info,
  KeyRound,
  Lock,
  PackageSearch,
  RotateCcw,
  ShoppingBag,
  User,
} from 'lucide-react';
import {
  Input,
  Modal,
  PrimaryButton,
  SecondaryButton,
} from '../../components/index.js';
import {
  AuthCardLayout,
  PasswordVisibilityToggle,
} from '../../components/customer/AuthCardLayout.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import {
  focusFirstInvalidField,
  validateForgotPasswordIdentifier,
  validateLoginField,
  validateLoginForm,
} from '../../utils/authValidation.js';
import { PRIMARY_TAGLINE } from '../../utils/brandConfig.js';

const LOGIN_FIELD_IDS = {
  identifier: 'login-identifier',
  password: 'login-password',
};

const RETURNING_CUSTOMER_BENEFITS = [
  {
    key: 'quick-reordering',
    title: 'Quick Reordering',
    description:
      'Pick up right where you left off and reorder family favourites with saved details.',
    icon: RotateCcw,
  },
  {
    key: 'live-order-status',
    title: 'Live Order Status',
    description:
      'View order confirmations, kitchen preparation updates, and pickup readiness anytime.',
    icon: PackageSearch,
  },
  {
    key: 'saved-preferences',
    title: 'Saved Cart & Preferences',
    description:
      'Keep your sweet selections, pack sizes, and Chunar fulfillment options synchronized.',
    icon: ShoppingBag,
  },
];

/**
 * Customer Login Page (/login).
 * Matching 2-column Organic Matcha Heritage card layout with email/mobile sign-in,
 * password show/hide toggle, Remember Me checkbox, and interactive Forgot Password modal.
 */
export function LoginPage({ onSubmit }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    login,
    isLoading,
    isSessionExpired,
    authError,
    clearAuthError,
  } = useAuth();

  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showSessionExpiredBanner = Boolean(
    location.state?.sessionExpired || isSessionExpired,
  );

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Sign In | Ramesh Sweet Shop — Chunar, Mirzapur';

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
    }, 3600);
  };

  const handleFieldChange = (event) => {
    const { name, type, value, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (authError) {
      clearAuthError();
    }

    if (type !== 'checkbox') {
      setErrors((prevErrors) => {
        if (!prevErrors[name]) {
          return prevErrors;
        }
        const nextErrors = { ...prevErrors };
        delete nextErrors[name];
        return nextErrors;
      });
    }
  };

  const handleFieldBlur = (event) => {
    const { name } = event.target;
    const message = validateLoginField(name, formData);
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

  const handleLoginSubmit = async (event) => {
    event.preventDefault();

    const { isValid, errors: validationErrors } = validateLoginForm(formData);
    setErrors(validationErrors);

    if (!isValid) {
      setToast(null);
      focusFirstInvalidField(validationErrors, LOGIN_FIELD_IDS);
      return;
    }

    if (typeof onSubmit === 'function') {
      onSubmit(formData);
      return;
    }

    const result = await login({
      identifier: formData.identifier.trim(),
      password: formData.password,
      rememberMe: formData.rememberMe,
    });

    if (result?.ok) {
      const fromLocation = location.state?.from;
      const redirectTarget = fromLocation?.pathname
        ? `${fromLocation.pathname}${fromLocation.search || ''}`
        : CUSTOMER_ROUTES.ACCOUNT;
      navigate(redirectTarget, { replace: true });
    }
  };

  const handleOpenForgotModal = () => {
    setForgotError('');
    setForgotIdentifier(formData.identifier.trim());
    setIsForgotModalOpen(true);
  };

  const handleForgotSubmit = (event) => {
    event.preventDefault();

    const { isValid, error } = validateForgotPasswordIdentifier(forgotIdentifier);
    if (!isValid) {
      setForgotError(error);
      focusFirstInvalidField(
        { identifier: error },
        { identifier: 'forgot-identifier' },
      );
      return;
    }

    const target = forgotIdentifier.trim();
    setForgotError('');
    setIsForgotModalOpen(false);
    showToast({
      type: 'info',
      title: 'Password Reset Preview',
      message: `Self-service password recovery for ${target} will connect with backend authentication in Phases 12 & 16.`,
    });
  };

  return (
    <>
      <AuthCardLayout
        benefitsAriaLabel="Returning customer benefits"
        quoteTagline={PRIMARY_TAGLINE}
        sideDescription="Welcome back to Ramesh Sweet Shop. Sign in to check ongoing order progress, review past boxes, or speed through checkout."
        benefits={RETURNING_CUSTOMER_BENEFITS}
        eyebrow="Customer Sign In &bull; Chunar, Mirzapur"
        title="Welcome Back"
        subtitle="Sign in to track your orders and enjoy faster checkout."
        toast={toast}
        onDismissToast={() => setToast(null)}
        footerLink={
          <p>
            New to Ramesh Sweet Shop?{' '}
            <Link
              to={CUSTOMER_ROUTES.REGISTER}
              className="focus-heritage rounded font-semibold text-sage-green underline-offset-4 transition-colors hover:text-walnut-brown hover:underline"
            >
              Create an Account
            </Link>
          </p>
        }
      >
        {showSessionExpiredBanner && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-glow bg-amber-glow/20 px-4 py-3 text-xs font-medium leading-relaxed text-walnut-brown"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-walnut-brown"
              aria-hidden="true"
            />
            <span>Your session has expired. Please sign in again.</span>
          </div>
        )}

        {authError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-orange-red/35 bg-orange-red/8 px-4 py-3 text-xs font-medium leading-relaxed text-orange-red"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-orange-red"
              aria-hidden="true"
            />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
          <Input
            label="Email or Mobile Number"
            id="login-identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            placeholder="Enter email or 10-digit mobile number"
            value={formData.identifier}
            onChange={handleFieldChange}
            onBlur={handleFieldBlur}
            error={errors.identifier}
            required
            leftIcon={<User className="h-4 w-4" />}
          />

          <Input
            label="Password"
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleFieldChange}
            onBlur={handleFieldBlur}
            error={errors.password}
            required
            leftIcon={<Lock className="h-4 w-4" />}
            rightElement={
              <PasswordVisibilityToggle
                isVisible={showPassword}
                onToggle={() => setShowPassword((prev) => !prev)}
                fieldLabel="password"
              />
            }
          />

          {/* Remember Me & Forgot Password Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <label
              htmlFor="login-remember-me"
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm text-walnut-brown/85 select-none"
            >
              <input
                id="login-remember-me"
                name="rememberMe"
                type="checkbox"
                checked={formData.rememberMe}
                onChange={handleFieldChange}
                className="focus-heritage h-4 w-4 cursor-pointer rounded border-walnut-brown/30 accent-sage-green"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={handleOpenForgotModal}
              className="focus-heritage inline-flex min-h-9 cursor-pointer items-center rounded px-1 text-xs font-semibold text-sage-green underline-offset-4 transition-colors hover:text-walnut-brown hover:underline"
            >
              Forgot Password?
            </button>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-sage-green/35 bg-sage-surface/35 px-3.5 py-2.5 text-xs leading-relaxed text-walnut-brown/85">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
              aria-hidden="true"
            />
            <span>
              Global <code>AuthContext</code> UI preview active &mdash; use any
              valid email/mobile &amp; password (or password{' '}
              <code>wrongpass</code> to test invalid-credential alerts).
            </span>
          </div>

          <div className="pt-1">
            <PrimaryButton
              type="submit"
              size="lg"
              variant="moss"
              fullWidth
              isLoading={isLoading}
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Sign In
            </PrimaryButton>
          </div>
        </form>
      </AuthCardLayout>

      {/* Forgot Password Stub Modal */}
      <Modal
        isOpen={isForgotModalOpen}
        onClose={() => {
          setForgotError('');
          setIsForgotModalOpen(false);
        }}
        title="Reset Your Password"
        subtitle="Self-service reset connects with backend auth in Phases 12 & 16."
        size="sm"
        footer={
          <>
            <SecondaryButton
              variant="outline"
              size="sm"
              onClick={() => {
                setForgotError('');
                setIsForgotModalOpen(false);
              }}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              form="forgot-password-form"
              variant="moss"
              size="sm"
              leftIcon={<KeyRound className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Request Reset
            </PrimaryButton>
          </>
        }
      >
        <form
          id="forgot-password-form"
          onSubmit={handleForgotSubmit}
          noValidate
          className="space-y-3"
        >
          <p className="text-xs leading-relaxed text-walnut-brown/80">
            Enter your registered email address or mobile number to preview the
            password recovery request flow.
          </p>
          <Input
            label="Email or Mobile Number"
            id="forgot-identifier"
            name="forgotIdentifier"
            type="text"
            autoComplete="username"
            placeholder="Enter registered email or mobile number"
            value={forgotIdentifier}
            onChange={(event) => {
              setForgotIdentifier(event.target.value);
              if (forgotError) {
                setForgotError('');
              }
            }}
            onBlur={() => {
              const { error } = validateForgotPasswordIdentifier(forgotIdentifier);
              setForgotError(error);
            }}
            error={forgotError}
            required
            leftIcon={<User className="h-4 w-4" />}
          />
        </form>
      </Modal>
    </>
  );
}

export default LoginPage;
