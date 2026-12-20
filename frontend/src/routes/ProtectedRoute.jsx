import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '../components/index.js';
import { useAuth } from '../hooks/useAuth.js';
import { CUSTOMER_ROUTES } from './routePaths.js';

/**
 * Customer route guard integrating global AuthContext.
 * - Shows LoadingSpinner while auth session state is resolving.
 * - Redirects unauthenticated or expired shoppers to /login with `from` and `sessionExpired` state.
 * - Set `allowPreview` to true only when intentionally previewing a protected UI route offline.
 */
export function ProtectedRoute({ children, allowPreview = false }) {
  const { isAuthenticated, isLoading, isSessionExpired } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <LoadingSpinner
        fullScreen
        size="lg"
        label="Checking your account session..."
        showLabel
      />
    );
  }

  if (!isAuthenticated && !allowPreview) {
    return (
      <Navigate
        to={CUSTOMER_ROUTES.LOGIN}
        replace
        state={{
          from: location,
          sessionExpired: isSessionExpired,
        }}
      />
    );
  }

  return children ?? <Outlet />;
}

export default ProtectedRoute;
