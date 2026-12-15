import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';

export default function RegisterPage() {
  return (
    <RoutePlaceholderCard
      title="Create Customer Account"
      routePath={CUSTOMER_ROUTES.REGISTER}
      description="Structural route placeholder for new customer registration with phone validation and saved delivery addresses."
    />
  );
}
