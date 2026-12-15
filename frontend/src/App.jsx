import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';
import { CartProvider } from './context/CartContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <CartProvider>
        <ScrollToTop />
        <AppRoutes />
      </CartProvider>
    </ErrorBoundary>
  );
}

export default App;
