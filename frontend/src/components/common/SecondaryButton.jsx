import {
  BUTTON_BASE_CLASSES,
  BUTTON_SIZE_CLASSES,
} from '../../utils/uiHelpers.js';
import { LoadingSpinner } from './LoadingSpinner.jsx';

const SECONDARY_VARIANTS = {
  outline:
    'border border-walnut-brown/30 bg-pure-white text-walnut-brown hover:border-walnut-brown hover:bg-warm-cream',
  cream:
    'border border-walnut-brown/15 bg-warm-cream text-walnut-brown hover:bg-warm-cream-dark',
  sage:
    'border border-sage-green/45 bg-sage-green-tint text-walnut-brown hover:bg-sage-green hover:text-pure-white',
  ghost:
    'bg-transparent text-walnut-brown hover:bg-warm-cream',
};

export function SecondaryButton({
  children,
  variant = 'outline',
  size = 'md',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  type = 'button',
  onClick,
  className = '',
  ...rest
}) {
  const variantClass = SECONDARY_VARIANTS[variant] || SECONDARY_VARIANTS.outline;
  const sizeClass = BUTTON_SIZE_CLASSES[size] || BUTTON_SIZE_CLASSES.md;
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${BUTTON_BASE_CLASSES} ${variantClass} ${sizeClass} ${widthClass} ${className}`.trim()}
      {...rest}
    >
      {isLoading ? (
        <LoadingSpinner size="sm" tone="walnut" label="Loading..." />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className="inline-flex shrink-0">{rightIcon}</span>
      )}
    </button>
  );
}

export default SecondaryButton;
