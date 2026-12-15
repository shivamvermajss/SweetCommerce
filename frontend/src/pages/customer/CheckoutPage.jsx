import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';

export default function CheckoutPage() {
  return (
    <RoutePlaceholderCard
      title="Checkout"
      routePath={CUSTOMER_ROUTES.CHECKOUT}
      description="Structural route placeholder for dual-fulfillment checkout (Home Delivery vs. Store Pickup), serviceable PIN validation, and COD / Razorpay payments."
    />
  );
}
