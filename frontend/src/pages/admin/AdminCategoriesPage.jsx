import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';

export default function AdminCategoriesPage() {
  return (
    <RoutePlaceholderCard
      title="Category Management"
      routePath={ADMIN_ROUTES.CATEGORIES}
      portal="admin"
      description="Structural route placeholder for product category CRUD, URL slugs, display ordering, and active/inactive toggles."
    />
  );
}
