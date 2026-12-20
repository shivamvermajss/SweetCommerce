import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

/**
 * Custom hook to access global customer authentication state and actions from AuthContext.
 * Throws a clear error if consumed outside of <AuthProvider>.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider. Wrap your component tree in <AuthProvider>.',
    );
  }
  return context;
}

export default useAuth;
