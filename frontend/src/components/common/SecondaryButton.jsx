import {
  BUTTON_BASE_CLASSES,
  BUTTON_SIZE_CLASSES,
} from '../../utils/uiHelpers.js';
import { LoadingSpinner } from './LoadingSpinner.jsx';

const SECONDARY_VARIANTS = {
  outline:
    'border border-walnut-brown/25 bg-pure-white text-walnut-brown hover:border-walnut-brown/45 hover:bg-sage-surface/35',
  cream:
    'border border-walnut-brown/20 bg-warm-cream text-walnut-brown hover:border-walnut-brown/40 hover:bg-sage-surface/35',
  sage:
    'border border-sage-green/45 bg-sage-surface/55 text-walnut-brown hover:bg-sage-green hover:text-pure-white',
  ghost:
    'bg-transparent text-walnut-brown hover:bg-sage-surface/35',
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
