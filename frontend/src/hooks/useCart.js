import { useContext } from 'react';
import { CartContext } from '../context/CartContext.jsx';

/**
 * Custom hook to access global shopping cart state and actions from CartContext.
 * Throws a clear error if consumed outside of <CartProvider>.
 */
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error(
      'useCart must be used within a CartProvider. Wrap your component tree in <CartProvider>.'
    );
  }
  return context;
}

export default useCart;
