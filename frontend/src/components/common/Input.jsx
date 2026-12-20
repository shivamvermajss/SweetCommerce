import { useId } from 'react';
import {
  FIELD_BASE_CLASSES,
  getFieldBorderClass,
} from '../../utils/uiHelpers.js';

export function Input({
  label,
  id,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  helperText,
  required = false,
  disabled = false,
  leftIcon,
  rightElement,
  className = '',
  ...rest
}) {
  const generatedId = useId();
  const fieldId = id || name || generatedId;
  const feedbackId = `${fieldId}-feedback`;

  return (
    <div className={`w-full ${className}`.trim()}>
      {label && (
        <label
          htmlFor={fieldId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-walnut-brown"
        >
          {label}
          {required && (
            <span className="ml-1 text-orange-red" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 inline-flex text-walnut-brown/55"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          id={fieldId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? feedbackId : undefined}
          className={`${FIELD_BASE_CLASSES} ${getFieldBorderClass(Boolean(error))} ${
            leftIcon ? 'pl-10' : ''
          } ${rightElement ? 'pr-11' : ''}`.trim()}
          {...rest}
        />

        {rightElement && (
          <span className="absolute right-3 inline-flex items-center">
            {rightElement}
          </span>
        )}
      </div>

      {error ? (
        <p id={feedbackId} role="alert" className="mt-1.5 text-xs font-medium text-orange-red">
          {error}
        </p>
      ) : (
        helperText && (
          <p id={feedbackId} className="mt-1.5 text-xs text-walnut-brown/70">
            {helperText}
          </p>
        )
      )}
    </div>
  );
}

export default Input;
