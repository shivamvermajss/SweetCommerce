import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';

export default function AdminInventoryPage() {
  return (
    <RoutePlaceholderCard
      title="Inventory Control"
      routePath={ADMIN_ROUTES.INVENTORY}
      portal="admin"
      description="Structural route placeholder for real-time weight-variant stock updates and out-of-stock availability toggles."
    />
  );
}
