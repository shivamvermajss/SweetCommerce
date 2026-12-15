import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';

export default function AdminOrdersPage() {
  return (
    <RoutePlaceholderCard
      title="Order Management"
      routePath={ADMIN_ROUTES.ORDERS}
      portal="admin"
      description="Structural route placeholder for filtering customer orders, inspecting COD / Razorpay payment status, and advancing orders across the 7 canonical statuses."
    />
  );
}
