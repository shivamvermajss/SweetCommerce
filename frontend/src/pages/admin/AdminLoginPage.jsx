import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';

export default function AdminLoginPage() {
  return (
    <RoutePlaceholderCard
      title="Admin Login"
      routePath={ADMIN_ROUTES.LOGIN}
      portal="admin"
      description="Structural route placeholder for dedicated shop administrator authentication."
    />
  );
}
