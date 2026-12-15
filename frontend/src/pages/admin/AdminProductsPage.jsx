import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { ADMIN_ROUTES } from '../../routes/routePaths.js';

export default function AdminProductsPage() {
  return (
    <RoutePlaceholderCard
      title="Product Management"
      routePath={ADMIN_ROUTES.PRODUCTS}
      portal="admin"
      description="Structural route placeholder for product CRUD, weight-variant pricing tiers, shelf-life metadata, dietary tags, and Cloudinary image uploads."
    />
  );
}
