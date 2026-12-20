import { motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';

const TOAST_STYLES = {
  success: {
    border: 'border-l-4 border-l-sage-green border-sage-green/35',
    iconColor: 'text-sage-green',
    icon: CheckCircle2,
  },
  error: {
    border: 'border-l-4 border-l-orange-red border-orange-red/30',
    iconColor: 'text-orange-red',
    icon: AlertCircle,
  },
  warning: {
    border: 'border-l-4 border-l-amber-glow border-amber-glow/45',
    iconColor: 'text-walnut-brown',
    icon: AlertTriangle,
  },
  info: {
    border: 'border-l-4 border-l-walnut-brown border-walnut-brown/20',
    iconColor: 'text-walnut-brown',
    icon: Info,
  },
};

export function ToastNotification({
  id,
  type = 'info',
  title,
  message,
  onClose,
  className = '',
}) {
  const style = TOAST_STYLES[type] || TOAST_STYLES.info;
  const Icon = style.icon;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.18 }}
      className={`flex w-full max-w-sm items-start gap-3 rounded-xl border bg-pure-white p-4 text-walnut-brown shadow-md ${style.border} ${className}`.trim()}
    >
      <Icon
        className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`}
        aria-hidden="true"
      />

      <div className="min-w-0 flex-1">
        {title && (
          <p className="font-sans text-sm font-semibold text-walnut-brown">
            {title}
          </p>
        )}
        {message && (
          <p className="mt-0.5 font-sans text-xs leading-relaxed text-walnut-brown/80">
            {message}
          </p>
        )}
      </div>

      {onClose && (
        <button
          type="button"
          onClick={() => onClose(id)}
          aria-label="Dismiss notification"
          className="focus-heritage inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-walnut-brown/55 transition-colors hover:bg-warm-cream hover:text-walnut-brown"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </motion.div>
  );
}

export default ToastNotification;
