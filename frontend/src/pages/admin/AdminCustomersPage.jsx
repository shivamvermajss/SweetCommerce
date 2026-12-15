import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';

export default function AdminCustomersPage() {
  return (
    <RoutePlaceholderCard
      title="Customer Directory"
      routePath={ADMIN_ROUTES.CUSTOMERS}
      portal="admin"
      description="Structural route placeholder for viewing registered customer profiles, order histories, and account active states."
    />
  );
}
