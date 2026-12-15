import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';

export default function MyOrdersPage() {
  return (
    <RoutePlaceholderCard
      title="My Orders"
      routePath={CUSTOMER_ROUTES.MY_ORDERS}
      description="Structural route placeholder for authenticated customer order history, status badges, order details, and eligible cancellation requests."
    />
  );
}
