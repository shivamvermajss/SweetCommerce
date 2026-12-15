import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';

export default function AdminDeliverySettingsPage() {
  return (
    <RoutePlaceholderCard
      title="Delivery & Store Settings"
      routePath={ADMIN_ROUTES.DELIVERY_SETTINGS}
      portal="admin"
      description="Structural route placeholder for configuring serviceable areas/PIN codes, delivery charges, minimum order thresholds, Store Pickup timings, and shop policies."
    />
  );
}
