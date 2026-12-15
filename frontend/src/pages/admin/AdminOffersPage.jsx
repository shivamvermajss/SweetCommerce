import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';

export default function AdminOffersPage() {
  return (
    <RoutePlaceholderCard
      title="Offers & Coupons"
      routePath={ADMIN_ROUTES.OFFERS}
      portal="admin"
      description="Structural route placeholder for creating, scheduling, and toggling promotional discount coupons and festive offers."
    />
  );
}
