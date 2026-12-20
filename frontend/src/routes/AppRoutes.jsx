import { Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout.jsx';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import AboutPage from '../pages/customer/AboutPage.jsx';
import AccountPage from '../pages/customer/AccountPage.jsx';
import CartPage from '../pages/customer/CartPage.jsx';
import CategoryPage from '../pages/customer/CategoryPage.jsx';
import CheckoutPage from '../pages/customer/CheckoutPage.jsx';
import ContactPage from '../pages/customer/ContactPage.jsx';
import HomePage from '../pages/customer/HomePage.jsx';
import LoginPage from '../pages/customer/LoginPage.jsx';
import MyOrdersPage from '../pages/customer/MyOrdersPage.jsx';
import OrderSuccessPage from '../pages/customer/OrderSuccessPage.jsx';
import ProductDetailPage from '../pages/customer/ProductDetailPage.jsx';
import RegisterPage from '../pages/customer/RegisterPage.jsx';
import ShopPage from '../pages/customer/ShopPage.jsx';
import TrackOrderPage from '../pages/customer/TrackOrderPage.jsx';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage.jsx';
import AdminCustomersPage from '../pages/admin/AdminCustomersPage.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import AdminDeliverySettingsPage from '../pages/admin/AdminDeliverySettingsPage.jsx';
import AdminInventoryPage from '../pages/admin/AdminInventoryPage.jsx';
import AdminLoginPage from '../pages/admin/AdminLoginPage.jsx';
import AdminOffersPage from '../pages/admin/AdminOffersPage.jsx';
import AdminOrdersPage from '../pages/admin/AdminOrdersPage.jsx';
import AdminProductsPage from '../pages/admin/AdminProductsPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import AdminRoute from './AdminRoute.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import { ADMIN_ROUTES, CUSTOMER_ROUTES } from './routePaths.js';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Customer Storefront Routes */}
      <Route element={<CustomerLayout />}>
        <Route path={CUSTOMER_ROUTES.HOME} element={<HomePage />} />
        <Route path={CUSTOMER_ROUTES.SHOP} element={<ShopPage />} />
        <Route path={CUSTOMER_ROUTES.CATEGORY} element={<CategoryPage />} />
        <Route path={CUSTOMER_ROUTES.PRODUCT_DETAIL} element={<ProductDetailPage />} />
        <Route path={CUSTOMER_ROUTES.CART} element={<CartPage />} />
        <Route path={CUSTOMER_ROUTES.CHECKOUT} element={<CheckoutPage />} />
        <Route path={CUSTOMER_ROUTES.ORDER_SUCCESS} element={<OrderSuccessPage />} />
        <Route path={CUSTOMER_ROUTES.TRACK_ORDER} element={<TrackOrderPage />} />
        <Route path={CUSTOMER_ROUTES.ABOUT} element={<AboutPage />} />
        <Route path={CUSTOMER_ROUTES.CONTACT} element={<ContactPage />} />
        <Route path={CUSTOMER_ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={CUSTOMER_ROUTES.REGISTER} element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path={CUSTOMER_ROUTES.ACCOUNT} element={<AccountPage />} />
          <Route path={CUSTOMER_ROUTES.MY_ORDERS} element={<MyOrdersPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Standalone Admin Auth Route */}
      <Route path={ADMIN_ROUTES.LOGIN} element={<AdminLoginPage />} />

      {/* Protected Admin Management Routes */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path={ADMIN_ROUTES.DASHBOARD} element={<AdminDashboardPage />} />
          <Route path={ADMIN_ROUTES.PRODUCTS} element={<AdminProductsPage />} />
          <Route path={ADMIN_ROUTES.CATEGORIES} element={<AdminCategoriesPage />} />
          <Route path={ADMIN_ROUTES.ORDERS} element={<AdminOrdersPage />} />
          <Route path={ADMIN_ROUTES.CUSTOMERS} element={<AdminCustomersPage />} />
          <Route path={ADMIN_ROUTES.INVENTORY} element={<AdminInventoryPage />} />
          <Route path={ADMIN_ROUTES.OFFERS} element={<AdminOffersPage />} />
          <Route path={ADMIN_ROUTES.DELIVERY_SETTINGS} element={<AdminDeliverySettingsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
