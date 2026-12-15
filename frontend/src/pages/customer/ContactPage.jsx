import RoutePlaceholderCard from '../../components/common/RoutePlaceholderCard.jsx';
import { CUSTOMER_ROUTES } from '../../routes/routePaths.js';

export default function ContactPage() {
  return (
    <RoutePlaceholderCard
      title="Contact & Location"
      routePath={CUSTOMER_ROUTES.CONTACT}
      description="Structural route placeholder for Ramesh Sweet Shop near Chunar Tehsil / Kachari, Chunar, Mirzapur, UP (phone, WhatsApp, hours, and Google Maps pin pending owner confirmation)."
    />
  );
}
