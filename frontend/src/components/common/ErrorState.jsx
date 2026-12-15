import { AlertCircle, RotateCcw } from 'lucide-react';
import { PrimaryButton } from './PrimaryButton.jsx';

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try Again',
  className = '',
}) {
  return (
    <div
      role="alert"
      className={`surface-card mx-auto flex w-full max-w-lg flex-col items-center border-orange-red/25 px-6 py-10 text-center ${className}`.trim()}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-red/10 text-orange-red">
        <AlertCircle className="h-7 w-7" aria-hidden="true" />
      </div>

      <h3 className="heading-card text-walnut-brown">{title}</h3>

      {message && (
        <p className="body-default mt-2 max-w-md text-walnut-brown/80">{message}</p>
      )}

      {onRetry && (
        <div className="mt-6">
          <PrimaryButton
            onClick={onRetry}
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          >
            {retryLabel}
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}

export default ErrorState;
