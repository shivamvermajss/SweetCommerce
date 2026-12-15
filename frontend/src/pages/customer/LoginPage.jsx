import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';

export default function LoginPage() {
  return (
    <RoutePlaceholderCard
      title="Customer Login"
      routePath={CUSTOMER_ROUTES.LOGIN}
      description="Structural route placeholder for customer authentication using registered phone/email and password."
    />
  );
}
