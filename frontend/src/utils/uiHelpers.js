import {
  BUTTON_HEIGHT_CLASSES,
  INPUT_STYLE_TOKENS,
  INTERACTION_TRANSITIONS,
} from './designSystem.js';

/**
 * Shared UI formatting and styling utilities synchronized with designSystem.js.
 */

export const BUTTON_SIZE_CLASSES = BUTTON_HEIGHT_CLASSES;

export const BUTTON_BASE_CLASSES = `btn-text inline-flex items-center justify-center font-medium ${INTERACTION_TRANSITIONS.control} cursor-pointer ${INTERACTION_TRANSITIONS.focusRing} disabled:cursor-not-allowed disabled:opacity-55`;

export const FIELD_BASE_CLASSES = `w-full ${INPUT_STYLE_TOKENS.height} ${INPUT_STYLE_TOKENS.radius} ${INPUT_STYLE_TOKENS.surface} px-3.5 text-sm ${INTERACTION_TRANSITIONS.control} ${INPUT_STYLE_TOKENS.disabled}`;

export function getFieldBorderClass(hasError) {
  return hasError
    ? `border ${INPUT_STYLE_TOKENS.error} focus:outline-none focus:ring-2`
    : `${INPUT_STYLE_TOKENS.border} ${INPUT_STYLE_TOKENS.focus}`;
}

export function formatINR(amount) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) {
    return '₹0';
  }
  const hasDecimals = Math.abs(numericAmount % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(numericAmount);
}
