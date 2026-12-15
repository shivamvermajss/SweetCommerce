import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';

export default function AboutPage() {
  return (
    <RoutePlaceholderCard
      title="About Ramesh Sweet Shop"
      routePath={CUSTOMER_ROUTES.ABOUT}
      description="Structural route placeholder for shop heritage, quality commitments, and Chunar, Mirzapur location context (real story copy pending owner confirmation)."
    />
  );
}
