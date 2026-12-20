import {
  BUTTON_BASE_CLASSES,
  BUTTON_SIZE_CLASSES,
} from '../../utils/uiHelpers.js';
import { LoadingSpinner } from './LoadingSpinner.jsx';

const PRIMARY_VARIANTS = {
  amber:
    'bg-walnut-brown text-pure-white hover:bg-forest-moss-hover active:bg-walnut-brown-dark shadow-sm',
  moss:
    'bg-walnut-brown text-pure-white hover:bg-forest-moss-hover active:bg-walnut-brown-dark shadow-sm',
  honey:
    'bg-amber-glow text-walnut-brown hover:bg-amber-glow-hover active:bg-amber-glow-hover shadow-sm',
  urgent:
    'bg-orange-red text-pure-white hover:bg-orange-red-hover active:bg-orange-red-hover shadow-sm',
};

export function PrimaryButton({
  children,
  variant = 'amber',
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
  const variantClass = PRIMARY_VARIANTS[variant] || PRIMARY_VARIANTS.amber;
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
        <LoadingSpinner size="sm" tone="white" label="Processing..." />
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

export default PrimaryButton;
