import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';

export default function OrderSuccessPage() {
  return (
    <RoutePlaceholderCard
      title="Order Confirmation"
      routePath={CUSTOMER_ROUTES.ORDER_SUCCESS}
      description="Structural route placeholder for post-checkout confirmation displaying the order reference ID, fulfillment summary, and order tracking link."
    />
  );
}
