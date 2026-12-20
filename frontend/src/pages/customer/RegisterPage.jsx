import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Info,
  Lock,
  Mail,
  MapPin,
  PackageSearch,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import { Input, PrimaryButton } from '../../components/index.js';
import {
  AuthCardLayout,
  PasswordVisibilityToggle,
} from '../../components/customer/AuthCardLayout.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import {
  focusFirstInvalidField,
  validatePasswordStrength,
  validateRegisterField,
  validateRegisterForm,
} from '../../utils/authValidation.js';
import { ALTERNATIVE_TAGLINE } from '../../utils/brandConfig.js';

const REGISTER_FIELD_IDS = {
  fullName: 'register-full-name',
  phone: 'register-phone',
  email: 'register-email',
  password: 'register-password',
  confirmPassword: 'register-confirm-password',
};

const REGISTRATION_BENEFITS = [
  {
    key: 'faster-checkout',
    title: 'Faster Checkout',
    description:
      'Skip typing contact details every visit and complete festive sweet orders in moments.',
    icon: Sparkles,
  },
  {
    key: 'order-tracking',
    title: 'Order Tracking',
    description:
      'Follow fresh batch preparation, pickup readiness, and home delivery progress in one place.',
    icon: PackageSearch,
  },
  {
    key: 'saved-addresses',
    title: 'Saved Chunar Addresses',
    description:
      'Keep your favourite Chunar delivery spots and store pickup preferences neatly saved.',
    icon: MapPin,
  },
];

/**
 * Customer Registration Page (/register).
 * 2-column Organic Matcha Heritage card layout with decorative benefits showcase
 * and accessible 5-field controlled registration form.
 */
export function RegisterPage({ onSubmit }) {
  const navigate = useNavigate();
  const { register, isLoading, authError, clearAuthError } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Create Account | Ramesh Sweet Shop — Chunar, Mirzapur';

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

  const passwordStrength = validatePasswordStrength(formData.password);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    const nextFormData = {
      ...formData,
      [name]: value,
    };

    setFormData(nextFormData);
    if (authError) {
      clearAuthError();
    }
    setErrors((prevErrors) => {
      if (
        !prevErrors[name] &&
        !(name === 'password' && (prevErrors.confirmPassword || touched.confirmPassword))
      ) {
        return prevErrors;
      }

      const nextErrors = { ...prevErrors };
      if (nextErrors[name]) {
        delete nextErrors[name];
      }

      if (
        name === 'password' &&
        (nextErrors.confirmPassword || (touched.confirmPassword && nextFormData.confirmPassword))
      ) {
        const confirmMessage = validateRegisterField('confirmPassword', nextFormData);
        if (confirmMessage) {
          nextErrors.confirmPassword = confirmMessage;
        } else {
          delete nextErrors.confirmPassword;
        }
      }

      return nextErrors;
    });
  };

  const handleFieldBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    const message = validateRegisterField(name, formData);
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

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    const { isValid, errors: validationErrors } = validateRegisterForm(formData);
    setTouched({
      fullName: true,
      phone: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    setErrors(validationErrors);

    if (!isValid) {
      setToast(null);
      focusFirstInvalidField(validationErrors, REGISTER_FIELD_IDS);
      return;
    }

    if (typeof onSubmit === 'function') {
      onSubmit(formData);
      return;
    }

    const result = await register({
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      password: formData.password,
    });

    if (result?.ok) {
      navigate(CUSTOMER_ROUTES.ACCOUNT, { replace: true });
    }
  };

  return (
    <AuthCardLayout
      benefitsAriaLabel="Customer account benefits"
      quoteTagline={ALTERNATIVE_TAGLINE}
      sideDescription="Create a customer profile to enjoy quick sweet ordering, live preparation status, and effortless home delivery or store pickup in Chunar."
      benefits={REGISTRATION_BENEFITS}
      eyebrow="Customer Portal &bull; Chunar, Mirzapur"
      title="Create Your Account"
      subtitle="Join our sweet shop storefront for faster ordering, live order updates, and saved Chunar delivery addresses."
      toast={toast}
      onDismissToast={() => setToast(null)}
      footerLink={
        <p>
          Already have an account?{' '}
          <Link
            to={CUSTOMER_ROUTES.LOGIN}
            className="focus-heritage rounded font-semibold text-sage-green underline-offset-4 transition-colors hover:text-walnut-brown hover:underline"
          >
            Login
          </Link>
        </p>
      }
    >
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

      <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
        <Input
          label="Full Name"
          id="register-full-name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="e.g. Ananya Verma"
          value={formData.fullName}
          onChange={handleFieldChange}
          onBlur={handleFieldBlur}
          error={errors.fullName}
          required
          leftIcon={<User className="h-4 w-4" />}
        />

        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <Input
            label="Mobile Number"
            id="register-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="10-digit mobile (e.g. 9876543210)"
            value={formData.phone}
            onChange={handleFieldChange}
            onBlur={handleFieldBlur}
            error={errors.phone}
            helperText="Accepts 10 digits or +91 format"
            required
            leftIcon={<Phone className="h-4 w-4" />}
          />

          <Input
            label="Email"
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleFieldChange}
            onBlur={handleFieldBlur}
            error={errors.email}
            required
            leftIcon={<Mail className="h-4 w-4" />}
          />
        </div>

        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <div>
            <Input
              label="Password"
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={errors.password}
              helperText="At least 8 characters with a letter and a number"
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

            {formData.password.length > 0 && (
              <div
                className="mt-2.5 space-y-1.5 rounded-xl border border-walnut-brown/12 bg-warm-cream/65 px-3 py-2"
                aria-live="polite"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-walnut-brown/75">
                    Password strength
                  </span>
                  <span
                    className={`font-semibold ${
                      passwordStrength.level === 'strong'
                        ? 'text-sage-green'
                        : passwordStrength.level === 'fair'
                          ? 'text-walnut-brown'
                          : 'text-orange-red'
                    }`}
                  >
                    {passwordStrength.label}
                  </span>
                </div>

                <div
                  className="grid grid-cols-3 gap-1.5"
                  aria-hidden="true"
                >
                  {[1, 2, 3].map((segment) => {
                    const isFilled = passwordStrength.score >= segment;
                    const barColor =
                      passwordStrength.level === 'strong'
                        ? 'bg-sage-green'
                        : passwordStrength.level === 'fair'
                          ? 'bg-amber-glow'
                          : 'bg-orange-red';

                    return (
                      <span
                        key={segment}
                        className={`h-1.5 rounded-full transition-colors ${
                          isFilled ? barColor : 'bg-walnut-brown/15'
                        }`}
                      />
                    );
                  })}
                </div>

                <ul className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5 text-[11px]">
                  {[
                    {
                      key: 'minLength',
                      label: '8+ chars',
                      met: passwordStrength.checks.minLength,
                    },
                    {
                      key: 'hasLetter',
                      label: '1 letter',
                      met: passwordStrength.checks.hasLetter,
                    },
                    {
                      key: 'hasNumber',
                      label: '1 number',
                      met: passwordStrength.checks.hasNumber,
                    },
                  ].map((rule) => (
                    <li
                      key={rule.key}
                      className={`inline-flex items-center gap-1 font-medium ${
                        rule.met ? 'text-sage-green' : 'text-walnut-brown/65'
                      }`}
                    >
                      <Check
                        className={`h-3 w-3 ${
                          rule.met ? 'opacity-100' : 'opacity-35'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{rule.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Input
            label="Confirm Password"
            id="register-confirm-password"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter password"
            value={formData.confirmPassword}
            onChange={handleFieldChange}
            onBlur={handleFieldBlur}
            error={errors.confirmPassword}
            required
            leftIcon={<Lock className="h-4 w-4" />}
            rightElement={
              <PasswordVisibilityToggle
                isVisible={showConfirmPassword}
                onToggle={() => setShowConfirmPassword((prev) => !prev)}
                fieldLabel="confirm password"
              />
            }
          />
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-sage-green/35 bg-sage-surface/35 px-3.5 py-2.5 text-xs leading-relaxed text-walnut-brown/85">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
            aria-hidden="true"
          />
          <span>
            Global <code>AuthContext</code> UI preview active &mdash; creating
            an account signs you in cleanly until live backend registration
            connects in Phases 12 &amp; 16.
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
            Create Account
          </PrimaryButton>
        </div>
      </form>
    </AuthCardLayout>
  );
}

export default RegisterPage;
