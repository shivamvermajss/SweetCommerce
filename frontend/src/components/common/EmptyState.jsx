import { isValidElement } from 'react';
import { PackageOpen } from 'lucide-react';
import { PrimaryButton } from './PrimaryButton.jsx';
import { SecondaryButton } from './SecondaryButton.jsx';

export function EmptyState({
  icon: IconProp,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className = '',
}) {
  const renderIcon = () => {
    if (!IconProp) {
      return <PackageOpen className="h-7 w-7" aria-hidden="true" />;
    }
    if (isValidElement(IconProp)) {
      return IconProp;
    }
    const IconComponent = IconProp;
    return <IconComponent className="h-7 w-7" aria-hidden="true" />;
  };

  return (
    <div
      className={`surface-card mx-auto flex w-full max-w-lg flex-col items-center px-6 py-10 text-center ${className}`.trim()}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-surface/55 text-walnut-brown">
        {renderIcon()}
      </div>

      {title && <h3 className="heading-card text-walnut-brown">{title}</h3>}

      {description && (
        <p className="body-default mt-2 max-w-md text-walnut-brown/75">
          {description}
        </p>
      )}

      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <PrimaryButton onClick={onAction}>{actionLabel}</PrimaryButton>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <SecondaryButton variant="outline" onClick={onSecondaryAction}>
              {secondaryActionLabel}
            </SecondaryButton>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
