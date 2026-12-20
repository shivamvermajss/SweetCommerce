/**
 * Client-side form validation utilities for Ramesh Sweet Shop customer authentication.
 * NOTE: All inputs validated here for UX feedback will also be re-validated server-side in Phase 12.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_PATTERN = /^[6-9]\d{9}$/;
const INDIAN_PINCODE_PATTERN = /^[1-9]\d{5}$/;

/**
 * Strips spaces, formatting punctuation, optional +91 / 91 prefix, and leading 0
 * from raw Indian phone number input.
 *
 * @param {string} [raw='']
 * @returns {string}
 */
export function normalizeIndianPhone(raw = '') {
  let cleaned = String(raw ?? '')
    .trim()
    .replace(/[\s\-().]+/g, '');

  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  } else if (
    cleaned.startsWith('91') &&
    (cleaned.length === 12 || (cleaned.length === 13 && cleaned[2] === '0'))
  ) {
    cleaned = cleaned.slice(2);
  }

  if (cleaned.length === 11 && cleaned.startsWith('0')) {
    cleaned = cleaned.slice(1);
  }

  return cleaned;
}

/**
 * Validates standard customer email format without consecutive or boundary dots.
 *
 * @param {string} [email='']
 * @returns {boolean}
 */
export function isValidEmail(email = '') {
  const trimmed = String(email ?? '').trim();
  if (!trimmed || trimmed.length > 254) {
    return false;
  }

  if (!EMAIL_PATTERN.test(trimmed) || trimmed.includes('..')) {
    return false;
  }

  const [localPart] = trimmed.split('@');
  if (!localPart || localPart.startsWith('.') || localPart.endsWith('.')) {
    return false;
  }

  return true;
}

/**
 * Validates a 10-digit Indian mobile number (starting with 6, 7, 8, or 9).
 *
 * @param {string} [phone='']
 * @returns {boolean}
 */
export function isValidIndianMobile(phone = '') {
  const normalized = normalizeIndianPhone(phone);
  return INDIAN_MOBILE_PATTERN.test(normalized);
}

/**
 * Evaluates password validity (>= 8 chars, >= 1 letter, >= 1 digit) and strength tier.
 *
 * @param {string} [password='']
 * @returns {{
 *   isValid: boolean,
 *   error: string,
 *   score: number,
 *   level: 'empty' | 'weak' | 'fair' | 'strong',
 *   label: string,
 *   checks: {
 *     minLength: boolean,
 *     hasLetter: boolean,
 *     hasNumber: boolean,
 *     hasMixedCase: boolean,
 *     hasSpecial: boolean,
 *   }
 * }}
 */
export function validatePasswordStrength(password = '') {
  const value = String(password ?? '');
  const minLength = value.length >= 8;
  const hasLetter = /[A-Za-z]/.test(value);
  const hasNumber = /\d/.test(value);
  const hasMixedCase = /[a-z]/.test(value) && /[A-Z]/.test(value);
  const hasSpecial = /[^A-Za-z0-9\s]/.test(value);

  const isValid = minLength && hasLetter && hasNumber;

  let error = '';
  if (!value) {
    error = 'Password is required.';
  } else if (!minLength) {
    error = 'Password must be at least 8 characters long.';
  } else if (!hasLetter && !hasNumber) {
    error = 'Password must include at least one letter and one number.';
  } else if (!hasLetter) {
    error = 'Password must include at least one letter.';
  } else if (!hasNumber) {
    error = 'Password must include at least one number.';
  }

  let score = 0;
  let level = 'empty';
  let label = '';

  if (value.length > 0) {
    if (!isValid) {
      score = 1;
      level = 'weak';
      label = 'Weak';
    } else if (value.length >= 10 && (hasMixedCase || hasSpecial)) {
      score = 3;
      level = 'strong';
      label = 'Strong';
    } else {
      score = 2;
      level = 'fair';
      label = 'Fair';
    }
  }

  return {
    isValid,
    error,
    score,
    level,
    label,
    checks: {
      minLength,
      hasLetter,
      hasNumber,
      hasMixedCase,
      hasSpecial,
    },
  };
}

/**
 * Validates a single Registration form field using full current form state.
 *
 * @param {string} fieldName
 * @param {object} [values={}]
 * @returns {string}
 */
export function validateRegisterField(fieldName, values = {}) {
  switch (fieldName) {
    case 'fullName': {
      const trimmed = String(values.fullName ?? '').trim();
      if (!trimmed) {
        return 'Full name is required.';
      }
      if (trimmed.length < 2) {
        return 'Full name must be at least 2 characters long.';
      }
      return '';
    }

    case 'phone': {
      const trimmed = String(values.phone ?? '').trim();
      if (!trimmed) {
        return 'Mobile number is required.';
      }
      if (!isValidIndianMobile(trimmed)) {
        return 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
      }
      return '';
    }

    case 'email': {
      const trimmed = String(values.email ?? '').trim();
      if (!trimmed) {
        return 'Email address is required.';
      }
      if (!isValidEmail(trimmed)) {
        return 'Enter a valid email address (e.g., name@example.com).';
      }
      return '';
    }

    case 'password': {
      return validatePasswordStrength(values.password).error;
    }

    case 'confirmPassword': {
      const confirmValue = String(values.confirmPassword ?? '');
      const passwordValue = String(values.password ?? '');
      if (!confirmValue) {
        return 'Please confirm your password.';
      }
      if (confirmValue !== passwordValue) {
        return 'Passwords do not match.';
      }
      return '';
    }

    default:
      return '';
  }
}

/**
 * Validates all Registration form fields.
 *
 * @param {object} [values={}]
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateRegisterForm(values = {}) {
  const fields = ['fullName', 'phone', 'email', 'password', 'confirmPassword'];
  const errors = {};

  for (const field of fields) {
    const message = validateRegisterField(field, values);
    if (message) {
      errors[field] = message;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates a single Login form field (`identifier` or `password`).
 *
 * @param {string} fieldName
 * @param {object} [values={}]
 * @returns {string}
 */
export function validateLoginField(fieldName, values = {}) {
  switch (fieldName) {
    case 'identifier': {
      const trimmed = String(values.identifier ?? '').trim();
      if (!trimmed) {
        return 'Please enter your email address or 10-digit mobile number.';
      }
      if (isValidEmail(trimmed) || isValidIndianMobile(trimmed)) {
        return '';
      }
      return 'Enter a valid email address or 10-digit Indian mobile number.';
    }

    case 'password': {
      const passwordValue = String(values.password ?? '');
      if (!passwordValue || passwordValue.trim().length === 0) {
        return 'Password is required.';
      }
      return '';
    }

    default:
      return '';
  }
}

/**
 * Validates all Login form fields.
 *
 * @param {object} [values={}]
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateLoginForm(values = {}) {
  const fields = ['identifier', 'password'];
  const errors = {};

  for (const field of fields) {
    const message = validateLoginField(field, values);
    if (message) {
      errors[field] = message;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates the Forgot Password identifier (email or 10-digit Indian mobile number).
 *
 * @param {string} [identifier='']
 * @returns {{ isValid: boolean, error: string }}
 */
export function validateForgotPasswordIdentifier(identifier = '') {
  const trimmed = String(identifier ?? '').trim();
  if (!trimmed) {
    return {
      isValid: false,
      error: 'Please enter your registered email address or mobile number.',
    };
  }

  if (!isValidEmail(trimmed) && !isValidIndianMobile(trimmed)) {
    return {
      isValid: false,
      error: 'Enter a valid email address or 10-digit Indian mobile number.',
    };
  }

  return {
    isValid: true,
    error: '',
  };
}

/**
 * Scrolls to and focuses the first invalid form field using ordered field-to-DOM ID entries.
 *
 * @param {Record<string, string>} [errors={}]
 * @param {Record<string, string>} [fieldIdMap={}]
 * @returns {string | null} Focused DOM element ID or null if not found/not in browser.
 */
export function focusFirstInvalidField(errors = {}, fieldIdMap = {}) {
  if (typeof document === 'undefined') {
    return null;
  }

  for (const [field, elementId] of Object.entries(fieldIdMap)) {
    if (errors[field]) {
      const element = document.getElementById(elementId);
      if (element) {
        if (typeof element.scrollIntoView === 'function') {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        if (typeof element.focus === 'function') {
          element.focus({ preventScroll: true });
        }
        return elementId;
      }
    }
  }

  return null;
}

/**
 * Validates a 6-digit Indian PIN code (first digit 1-9).
 *
 * @param {string} [pincode='']
 * @returns {boolean}
 */
export function isValidIndianPincode(pincode = '') {
  const cleaned = String(pincode ?? '').replace(/\s+/g, '');
  return INDIAN_PINCODE_PATTERN.test(cleaned);
}

/**
 * Validates a single Customer Profile form field (`fullName`, `phone`, or `email`).
 *
 * @param {string} fieldName
 * @param {object} [values={}]
 * @returns {string}
 */
export function validateProfileField(fieldName, values = {}) {
  if (!['fullName', 'phone', 'email'].includes(fieldName)) {
    return '';
  }
  return validateRegisterField(fieldName, values);
}

/**
 * Validates the Customer Profile edit form (`fullName`, `phone`, `email`).
 *
 * @param {object} [values={}]
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateProfileForm(values = {}) {
  const fields = ['fullName', 'phone', 'email'];
  const errors = {};

  for (const field of fields) {
    const message = validateProfileField(field, values);
    if (message) {
      errors[field] = message;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates a single Saved Address form field.
 *
 * @param {string} fieldName
 * @param {object} [values={}]
 * @returns {string}
 */
export function validateAddressField(fieldName, values = {}) {
  switch (fieldName) {
    case 'label': {
      const trimmed = String(values.label ?? '').trim();
      if (!trimmed) {
        return 'Address label is required (e.g., Home, Work).';
      }
      if (trimmed.length < 2) {
        return 'Address label must be at least 2 characters long.';
      }
      return '';
    }

    case 'recipientName': {
      const trimmed = String(values.recipientName ?? '').trim();
      if (!trimmed) {
        return 'Recipient name is required.';
      }
      if (trimmed.length < 2) {
        return 'Recipient name must be at least 2 characters long.';
      }
      return '';
    }

    case 'phone': {
      const trimmed = String(values.phone ?? '').trim();
      if (!trimmed) {
        return 'Mobile number is required.';
      }
      if (!isValidIndianMobile(trimmed)) {
        return 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
      }
      return '';
    }

    case 'addressLine': {
      const trimmed = String(values.addressLine ?? '').trim();
      if (!trimmed) {
        return 'Street or house address line is required.';
      }
      if (trimmed.length < 5) {
        return 'Please enter a more complete street or house address.';
      }
      return '';
    }

    case 'area': {
      const trimmed = String(values.area ?? '').trim();
      if (!trimmed) {
        return 'Area / locality is required.';
      }
      if (trimmed.length < 2) {
        return 'Area / locality must be at least 2 characters long.';
      }
      return '';
    }

    case 'pincode': {
      const trimmed = String(values.pincode ?? '').trim();
      if (!trimmed) {
        return '6-digit Indian pincode is required.';
      }
      if (!isValidIndianPincode(trimmed)) {
        return 'Enter a valid 6-digit Indian pincode (e.g., 231304).';
      }
      return '';
    }

    default:
      return '';
  }
}

/**
 * Validates the complete Saved Address modal form.
 *
 * @param {object} [values={}]
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateAddressForm(values = {}) {
  const fields = [
    'label',
    'recipientName',
    'phone',
    'addressLine',
    'area',
    'pincode',
  ];
  const errors = {};

  for (const field of fields) {
    const message = validateAddressField(field, values);
    if (message) {
      errors[field] = message;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates a single Checkout Customer Information field.
 * `email` and `landmark` are optional; `email` is format-checked when entered.
 *
 * @param {string} fieldName
 * @param {object} [values={}]
 * @returns {string}
 */
export function validateCheckoutCustomerField(fieldName, values = {}) {
  switch (fieldName) {
    case 'fullName':
      return validateRegisterField('fullName', values);

    case 'phone':
    case 'addressLine':
    case 'area':
    case 'pincode':
      return validateAddressField(fieldName, values);

    case 'email': {
      const trimmed = String(values.email ?? '').trim();
      if (!trimmed) {
        return '';
      }
      if (!isValidEmail(trimmed)) {
        return 'Enter a valid email address (e.g., name@example.com).';
      }
      return '';
    }

    default:
      return '';
  }
}

/**
 * Validates the Checkout Customer Information form (Sub-phases 09.1–09.2).
 * Address, area, and pincode are only required when `deliveryMethod === 'home_delivery'`.
 *
 * @param {object} [values={}]
 * @param {{ deliveryMethod?: 'home_delivery' | 'store_pickup' }} [options={}]
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateCheckoutCustomerForm(values = {}, options = {}) {
  const { deliveryMethod = 'home_delivery' } = options || {};
  const fields =
    deliveryMethod === 'store_pickup'
      ? ['fullName', 'phone', 'email']
      : ['fullName', 'phone', 'email', 'addressLine', 'area', 'pincode'];
  const errors = {};

  for (const field of fields) {
    const message = validateCheckoutCustomerField(field, values);
    if (message) {
      errors[field] = message;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates preferred Checkout date and time slot selection (Sub-phase 09.3).
 *
 * @param {{ date?: string, timeSlot?: string }} [schedule={}]
 * @returns {{ isValid: boolean, error: string, dateError: string, slotError: string }}
 */
export function validateCheckoutSchedule(schedule = {}) {
  const dateValue = String(schedule?.date ?? '').trim();
  const slotValue = String(schedule?.timeSlot ?? '').trim();

  if (!dateValue) {
    const msg = 'Please select a preferred date.';
    return { isValid: false, error: msg, dateError: msg, slotError: '' };
  }

  if (!slotValue) {
    const msg = 'Please select a preferred time slot.';
    return { isValid: false, error: msg, dateError: '', slotError: msg };
  }

  return {
    isValid: true,
    error: '',
    dateError: '',
    slotError: '',
  };
}

/**
 * Validates Checkout payment method selection (`cod` or `online`).
 *
 * @param {string} [paymentMethod='']
 * @returns {{ isValid: boolean, error: string, value: string }}
 */
export function validateCheckoutPaymentMethod(paymentMethod = '') {
  const normalized = String(paymentMethod ?? '')
    .trim()
    .toLowerCase();

  if (normalized === 'cod' || normalized === 'online') {
    return {
      isValid: true,
      error: '',
      value: normalized,
    };
  }

  return {
    isValid: false,
    error:
      'Please select a valid payment method (Cash on Delivery or Online Payment).',
    value: '',
  };
}

/**
 * Validates a single Admin Login form field (`email` or `password`).
 *
 * @param {string} fieldName
 * @param {object} [values={}]
 * @returns {string}
 */
export function validateAdminLoginField(fieldName, values = {}) {
  switch (fieldName) {
    case 'email': {
      const trimmed = String(values.email ?? '').trim();
      if (!trimmed) {
        return 'Admin email address is required.';
      }
      if (!isValidEmail(trimmed)) {
        return 'Enter a valid email address (e.g., owner@rameshsweets.in).';
      }
      return '';
    }

    case 'password': {
      const pwd = String(values.password ?? '');
      if (!pwd || pwd.trim().length === 0) {
        return 'Password is required.';
      }
      return '';
    }

    default:
      return '';
  }
}

/**
 * Validates all Admin Login form fields (`email` and `password`).
 *
 * @param {object} [values={}]
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateAdminLoginForm(values = {}) {
  const fields = ['email', 'password'];
  const errors = {};

  for (const field of fields) {
    const message = validateAdminLoginField(field, values);
    if (message) {
      errors[field] = message;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
