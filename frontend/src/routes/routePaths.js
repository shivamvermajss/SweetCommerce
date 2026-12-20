export const CUSTOMER_ROUTES = {
  HOME: '/',
  SHOP: '/shop',
  CATEGORY: '/category/:slug',
  PRODUCT_DETAIL: '/product/:slug',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_SUCCESS: '/order-success',
  MY_ORDERS: '/my-orders',
  ACCOUNT: '/account',
  TRACK_ORDER: '/track-order',
  ABOUT: '/about',
  CONTACT: '/contact',
  LOGIN: '/login',
  REGISTER: '/register',
};

export const ADMIN_ROUTES = {
  LOGIN: '/admin/login',
  DASHBOARD: '/admin/dashboard',
  PRODUCTS: '/admin/products',
  CATEGORIES: '/admin/categories',
  ORDERS: '/admin/orders',
  CUSTOMERS: '/admin/customers',
  INVENTORY: '/admin/inventory',
  OFFERS: '/admin/offers',
  DELIVERY_SETTINGS: '/admin/delivery-settings',
};

export const ROUTES = {
  CUSTOMER: CUSTOMER_ROUTES,
  ADMIN: ADMIN_ROUTES,
};

export function getCategoryPath(slug) {
  if (!slug) {
    return CUSTOMER_ROUTES.SHOP;
  }
  return `/category/${encodeURIComponent(String(slug).trim())}`;
}

export function getProductPath(slug) {
  if (!slug) {
    return CUSTOMER_ROUTES.SHOP;
  }
  return `/product/${encodeURIComponent(String(slug).trim())}`;
}
