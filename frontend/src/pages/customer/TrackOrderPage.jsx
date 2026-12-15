import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';

export default function TrackOrderPage() {
  return (
    <RoutePlaceholderCard
      title="Track Order"
      routePath={CUSTOMER_ROUTES.TRACK_ORDER}
      description="Structural route placeholder for real-time order tracking across all 7 canonical fulfillment statuses."
    />
  );
}
