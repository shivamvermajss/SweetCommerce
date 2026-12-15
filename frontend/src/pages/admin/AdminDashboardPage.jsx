import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';

export default function AdminDashboardPage() {
  return (
    <RoutePlaceholderCard
      title="Admin Dashboard"
      routePath={ADMIN_ROUTES.DASHBOARD}
      portal="admin"
      description="Structural route placeholder for store KPIs, pending Home Delivery / Store Pickup orders, revenue metrics, and low-stock alerts."
    />
  );
}
