import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  FIELD_BASE_CLASSES,
  getFieldBorderClass,
} from '../../utils/uiHelpers.js';

export function Select({
  label,
  id,
  name,
  value,
  onChange,
  options = [],
  placeholder,
  error,
  helperText,
  required = false,
  disabled = false,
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

      <div className="relative">
        <select
          id={fieldId}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? feedbackId : undefined}
          className={`appearance-none pr-10 ${FIELD_BASE_CLASSES} ${getFieldBorderClass(
            Boolean(error)
          )}`.trim()}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={Boolean(opt.disabled)}
            >
              {opt.label}
            </option>
          ))}
        </select>

        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-walnut-brown/65"
          aria-hidden="true"
        />
      </div>

      {error ? (
        <p id={feedbackId} className="mt-1.5 text-xs font-medium text-orange-red">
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

export default Select;
