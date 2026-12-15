import { Outlet } from 'react-router-dom';

/**
 * Scaffolded customer authentication guard.
 * Currently acts as a pass-through until AuthContext is integrated in later phases.
 */
export default function ProtectedRoute({ children }) {
  return children ?? <Outlet />;
}
