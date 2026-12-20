import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Info, Lock, Mail, ShieldCheck } from 'lucide-react';
import {
  Badge,
  BrandLogo,
  Input,
  PrimaryButton,
} from '../../components/index.js';
import { PasswordVisibilityToggle } from '../../components/customer/AuthCardLayout.jsx';
import { ADMIN_ROUTES, CUSTOMER_ROUTES } from '../../routes/routePaths.js';
import {
  focusFirstInvalidField,
  validateAdminLoginField,
  validateAdminLoginForm,
} from '../../utils/authValidation.js';

const ADMIN_LOGIN_FIELD_IDS = {
  email: 'admin-login-email',
  password: 'admin-login-password',
};

/**
 * Dedicated Owner Console Login Page (/admin/login).
 * Centered Organic Matcha Heritage card with Email + Password validation,
 * accessible visibility toggle, and preview navigation to /admin/dashboard.
 */
export function AdminLoginPage({ onSubmit }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Admin Login | Ramesh Sweet Shop';

    return () => {
      document.title = previousTitle;
    };
  }, []);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prevErrors) => {
      if (!prevErrors[name]) {
        return prevErrors;
      }
      const nextErrors = { ...prevErrors };
      delete nextErrors[name];
      return nextErrors;
    });
  };

  const handleFieldBlur = (event) => {
    const { name } = event.target;
    const message = validateAdminLoginField(name, formData);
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

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const { isValid, errors: validationErrors } =
      validateAdminLoginForm(formData);
    setErrors(validationErrors);

    if (!isValid) {
      focusFirstInvalidField(validationErrors, ADMIN_LOGIN_FIELD_IDS);
      return;
    }

    const sanitizedPayload = {
      email: formData.email.trim(),
      password: formData.password,
    };

    if (typeof onSubmit === 'function') {
      onSubmit(sanitizedPayload);
      return;
    }

    navigate(ADMIN_ROUTES.DASHBOARD, { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-warm-cream px-4 py-10 font-sans text-walnut-brown">
      <div className="w-full max-w-md space-y-6">
        {/* Centered Heritage Brand Crest */}
        <div className="flex flex-col items-center text-center">
          <BrandLogo
            size="md"
            variant="dark"
            showTagline={false}
            to={CUSTOMER_ROUTES.HOME}
          />
        </div>

        {/* Owner Login Card */}
        <section
          aria-labelledby="admin-login-heading"
          className="surface-card rounded-2xl border border-walnut-brown/15 bg-pure-white p-6 shadow-sm sm:p-8"
        >
          <div className="border-b border-walnut-brown/12 pb-5 text-center">
            <div className="mb-3 flex justify-center">
              <Badge
                variant="amber"
                size="sm"
                icon={<ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Restricted Owner Portal
              </Badge>
            </div>

            <h1
              id="admin-login-heading"
              className="font-display text-2xl font-bold tracking-tight text-walnut-brown sm:text-3xl"
            >
              Owner Console Login
            </h1>
            <p className="mt-1.5 text-sm text-walnut-brown/75">
              Authorized shop management access only
            </p>
          </div>

          <form
            onSubmit={handleFormSubmit}
            noValidate
            className="mt-6 space-y-4"
          >
            <Input
              label="Admin Email"
              id={ADMIN_LOGIN_FIELD_IDS.email}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="owner@rameshsweets.in"
              value={formData.email}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              error={errors.email}
              required
              leftIcon={<Mail className="h-4 w-4" />}
            />

            <Input
              label="Password"
              id={ADMIN_LOGIN_FIELD_IDS.password}
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter owner password"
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
                  fieldLabel="admin password"
                />
              }
            />

            <div className="flex items-start gap-2.5 rounded-xl border border-sage-green/35 bg-sage-surface/35 px-3.5 py-2.5 text-xs leading-relaxed text-walnut-brown/85">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-sage-green"
                aria-hidden="true"
              />
              <span>
                UI Preview Mode &mdash; backend role-based JWT authentication (
                <code>POST /api/v1/auth/admin/login</code>) connects in Phases
                12 &amp; 17.
              </span>
            </div>

            <div className="pt-1">
              <PrimaryButton
                type="submit"
                size="lg"
                variant="moss"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Sign In to Dashboard
              </PrimaryButton>
            </div>
          </form>
        </section>

        {/* Return to Customer Store */}
        <div className="text-center">
          <Link
            to={CUSTOMER_ROUTES.HOME}
            className="focus-heritage inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-walnut-brown/80 transition-colors hover:text-sage-green"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Customer Store</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminLoginPage;
