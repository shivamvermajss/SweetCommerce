import { Outlet } from 'react-router-dom';

/**
 * Scaffolded admin role authorization guard.
 * Currently acts as a pass-through until AuthContext admin role checks are integrated.
 */
export default function AdminRoute({ children }) {
  return children ?? <Outlet />;
}
