# Ramesh Sweet Shop — Technical Architecture Document

**Document Status:** Finalized Baseline (Phase 00 – Project Initialization & Planning)  
**Sub-Phase:** 00.2 – Technical Architecture Planning  
**Aligned Requirements Baseline:** [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md)  
**Technology Stack:** MERN Stack (`MongoDB`, `Express.js`, `React`, `Node.js`) — **JavaScript Only (`.js` / `.jsx`, Zero TypeScript)**  

---

## 1. High-Level System Architecture

### 1.1 Architectural Approach
Ramesh Sweet Shop is structured as a **clean, modular-monolith MERN application** with strict separation between the React Single-Page Application (SPA) client and the Node.js/Express REST API server. This keeps deployment, local development, debugging, and transactional stock consistency simple and reliable without premature microservices overhead.

- **Strict JavaScript Mandate:** All frontend and backend source files use standard ES Modules JavaScript (`.js` and `.jsx`). TypeScript (`tsconfig.json`, `.ts`, `.tsx`) is excluded across the entire repository.
- **Zero-Trust Client Pricing:** While the frontend maintains cart state locally for snappy UX, all pricing, stock levels, coupon discounts, delivery fees, and minimum order validations are recomputed authoritatively on the backend during cart validation and checkout.

### 1.2 Topology & Deployment Architecture

| Layer | Technology & Runtime | Hosting / Provider | Primary Responsibility |
| :--- | :--- | :--- | :--- |
| **Client (Frontend SPA)** | React.js + Vite (`.jsx`/`.js`), Tailwind CSS | **Vercel** | Responsive Modern Indian Heritage storefront (13 routes) & Admin portal (9 routes) |
| **API Server (Backend)** | Node.js + Express.js (`/api/v1`) | **Render** | Business logic, auth/RBAC, atomic stock enforcement, Razorpay verification, admin CRUD |
| **Database** | MongoDB + Mongoose ODM | **MongoDB Atlas** | Persistent storage across 8 domain collections with schema validation and indexes |
| **Media CDN** | Cloudinary SDK | **Cloudinary** | Optimized image hosting for sweets, categories, and shop visuals |
| **Payment Gateway** | Razorpay Orders API + Checkout SDK | **Razorpay** | Online payments (UPI, cards, net banking, wallets) alongside COD |
| **Location Services** | Google Maps Embed / Deep Links | **Google Maps** | Store locator pin & pickup directions driven by `BusinessSettings` |
| **Notifications** | Abstracted `notificationService.js` | **WhatsApp / Email Hooks** | Non-blocking order placement and status update triggers (activated post owner confirmation) |

```mermaid
flowchart LR
    Customer["Customer Browser (Mobile / Desktop)"] -->|"HTTPS / Static SPA"| Vercel["Vercel: React + Vite SPA"]
    Admin["Admin Browser"] -->|"HTTPS / Admin Portal"| Vercel
    Vercel -->|"HTTPS REST JSON (/api/v1)"| Render["Render: Node.js + Express API"]
    Render -->|"Mongoose ODM / TLS"| Atlas["MongoDB Atlas (8 Collections)"]
    Render -->|"Image Upload / Deletion"| Cloudinary["Cloudinary Media CDN"]
    Render -->|"Order Creation & HMAC Verify"| Razorpay["Razorpay Payment Gateway"]
    Render -->|"Event Hooks"| Notify["WhatsApp / Email Notification Hooks"]
    Vercel -->|"Embed & Directions URL"| Maps["Google Maps"]
```

---

## 2. Frontend Architecture (`frontend/`)

### 2.1 Technology Stack
- **Core Framework:** React.js + Vite (JavaScript `.jsx` / `.js`)
- **Styling:** Tailwind CSS configured with the **Modern Indian Heritage** palette (`#F0E7D6` Warm Cream, `#5A3E2B` Walnut Brown, `#87A96B` Sage Green, `#D5851F` Amber Glow, `#EA2E00` Orange Red, `#FFFFFF` White) and Google Fonts (`Playfair Display` headings, `Inter` body/buttons).
- **Routing:** `react-router-dom`
- **HTTP Client:** `axios` (centralized instance with base URL `/api/v1`, JWT bearer/cookie handling, and normalized error handling)
- **Icons & Motion:** `lucide-react` (crisp UI icons) and `framer-motion` (subtle modal, drawer, and card transitions)

### 2.2 Directory Layout (`frontend/src/`)

```text
frontend/
├── public/                     # Static favicon, manifest, SEO metadata
├── index.html                  # Google Fonts (Playfair Display, Inter) & root mount
├── tailwind.config.js          # Brand colors, typography tokens, spacing
├── vite.config.js              # Vite build & local /api proxy configuration
└── src/
    ├── assets/                 # Brand logos, SVG motifs, placeholder frames
    ├── components/
    │   ├── common/             # Button, Input, Modal, Badge, Spinner, PriceTag, EmptyState
    │   ├── customer/           # ProductCard, WeightSelector, FreshnessBadge, CartDrawer, OrderTimeline
    │   └── admin/              # Sidebar, StatCard, DataTable, VariantEditor, StatusUpdater
    ├── layouts/
    │   ├── CustomerLayout.jsx  # Public navbar, category menu, cart drawer trigger, heritage footer
    │   └── AdminLayout.jsx     # Admin sidebar navigation, top bar, role indicator
    ├── pages/
    │   ├── customer/           # Home, Shop, Category, ProductDetail, Cart, Checkout, OrderSuccess, MyOrders, TrackOrder, About, Contact, Login, Register
    │   └── admin/              # AdminLogin, Dashboard, Products, Categories, Orders, Customers, Inventory, Offers, DeliverySettings
    ├── routes/
    │   ├── AppRoutes.jsx       # Route tree mapping all 13 customer + 9 admin routes
    │   ├── ProtectedRoute.jsx  # Guards authenticated customer routes
    │   └── AdminRoute.jsx      # Guards routes requiring role === 'admin'
    ├── hooks/                  # useAuth.js, useCart.js, useToast.js, useDebounce.js
    ├── context/
    │   ├── AuthContext.jsx     # Session state, user/admin identity, login/logout/register
    │   ├── CartContext.jsx     # Weight-variant cart state, coupon code, fulfillment mode
    │   └── ToastContext.jsx    # Global notification queue
    ├── services/               # apiClient.js, authService.js, productService.js, categoryService.js, orderService.js, paymentService.js, deliveryService.js, couponService.js, adminService.js
    ├── utils/                  # formatCurrency.js, orderStatusHelpers.js, validators.js
    ├── styles/                 # index.css (Tailwind layers & custom typography classes)
    ├── App.jsx
    └── main.jsx
```

### 2.3 State Management Strategy
1. **`AuthContext`:**
   - Stores `{ user, token, isAuthenticated, isLoading }` and exposes `login`, `adminLogin`, `register`, `logout`, and `refreshProfile`.
   - On initialization, validates any stored session via `GET /api/v1/auth/me` so expired or deactivated accounts are immediately cleared.
2. **`CartContext` + `localStorage` Persistence:**
   - Persists cart line items under a versioned `localStorage` key (`rss_cart_v1`) so both guest browsers and logged-in shoppers keep their items across refreshes.
   - Each cart item is uniquely identified by `(productId, variantId)` — adding `250g` and `500g` of the same sweet creates two separate line items with independent quantities.
   - **Authoritative Server Re-validation:** Whenever entering `/cart` or `/checkout` (and before payment/order submission), `CartContext` calls `POST /api/v1/cart/validate` to fetch live prices, detect out-of-stock variants, calculate coupon savings, determine delivery fees for the chosen area/PIN code, and verify minimum order thresholds.
3. **`ToastContext`:**
   - Provides consistent toast notifications for add-to-cart feedback, stock alerts, validation warnings, and admin actions.

### 2.4 Routing & Layout Separation
- **`CustomerLayout`:** Wraps all storefront routes:
  - Public routes: `/`, `/shop`, `/category/:slug`, `/product/:slug`, `/cart`, `/order-success`, `/track-order`, `/about`, `/contact`, `/login`, `/register`.
  - Checkout (`/checkout`): Rendered in `CustomerLayout`; supports authenticated customers (with prefilled saved addresses) and guest checkout with contact verification (aligned with `Order.userId` / `Order.guestInfo`, subject to owner preference).
  - `ProtectedRoute` routes: `/my-orders` (requires active customer authentication; unauthenticated visitors redirect to `/login` with return path).
- **`AdminLayout`:**
  - `/admin/login` renders outside the protected shell as an isolated admin authentication page.
  - All 8 operational routes (`/admin/dashboard`, `/admin/products`, `/admin/categories`, `/admin/orders`, `/admin/customers`, `/admin/inventory`, `/admin/offers`, `/admin/delivery-settings`) are nested inside `AdminRoute` + `AdminLayout`. Non-admin or unauthenticated requests redirect immediately to `/admin/login`.

---

## 3. Backend Architecture (`backend/`)

### 3.1 Technology Stack
- **Runtime & Framework:** Node.js + Express.js (JavaScript only)
- **Database ODM:** Mongoose (`mongoose`)
- **Security & Auth:** `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`
- **Validation:** `express-validator`
- **Media & Payments:** `multer` (memory buffer for image upload validation), `cloudinary`, `razorpay`, built-in Node `crypto` (HMAC SHA-256 verification)

### 3.2 Layered Directory Layout (`backend/`)

```text
backend/
├── package.json
├── .env.example                # Documented environment variable keys (no secrets)
├── uploads/                    # Ephemeral staging folder if disk buffering is used (gitignored)
└── src/
    ├── server.js               # HTTP server bootstrap & graceful shutdown
    ├── app.js                  # Express middleware stack, /api/v1 route mounting, 404 & error handlers
    ├── config/
    │   ├── env.js              # Environment validation at startup
    │   ├── db.js               # MongoDB Atlas connection setup
    │   ├── cloudinary.js       # Cloudinary client configuration
    │   └── razorpay.js         # Razorpay SDK instance initialization
    ├── models/                 # 8 Mongoose schemas (User, Category, Product, Order, Review, Coupon, DeliveryArea, BusinessSettings)
    ├── controllers/            # Thin HTTP layer parsing req and returning ApiResponse
    ├── services/               # Domain logic (pricingService, inventoryService, orderService, paymentService, cloudinaryService, notificationService)
    ├── middleware/
    │   ├── authMiddleware.js   # JWT extraction, verification, active user lookup
    │   ├── roleMiddleware.js   # authorizeRoles('admin') guard
    │   ├── validateMiddleware.js # Aggregates express-validator errors into ApiError(422)
    │   ├── uploadMiddleware.js # File type/size restrictions for admin image uploads
    │   └── errorMiddleware.js  # Centralized Express error normalizer
    ├── routes/                 # Modular v1 route files mounted under /api/v1
    ├── utils/
    │   ├── asyncHandler.js     # Eliminates repetitive try/catch in async controllers
    │   ├── ApiError.js         # Custom operational error with statusCode & errors array
    │   ├── ApiResponse.js      # Standardized JSON success wrapper
    │   ├── orderNumber.js      # Generates readable order numbers (e.g., RSS-YYYYMMDD-XXXX)
    │   └── constants.js        # Canonical enums: roles, fulfillment types, 7 order statuses
    └── scripts/
        └── seedAdmin.js        # Secure CLI script for initial admin user provisioning
```

### 3.3 Centralized Error Handling & Response Contract
- **`asyncHandler(fn)`:** Wraps every asynchronous Express route handler and passes thrown/rejected errors directly to `next(err)`.
- **`ApiError`:** Extends `Error` with `statusCode`, `message`, `errors` (array of field validation issues), and `isOperational = true`.
- **`errorMiddleware`:** Intercepts all errors and normalizes Mongoose `CastError` (`400`), duplicate key `11000` (`409`), Mongoose `ValidationError` (`422`), JWT expiry/tamper errors (`401`), and `ApiError` instances into a consistent response payload. Stack traces are logged server-side and hidden from API responses in production.
- **`ApiResponse`:** Enforces uniform JSON envelopes across all controllers:

```json
// Success Envelope
{
  "success": true,
  "statusCode": 200,
  "message": "Products fetched successfully",
  "data": {},
  "meta": { "page": 1, "limit": 12, "total": 48 }
}

// Error Envelope
{
  "success": false,
  "statusCode": 422,
  "message": "Validation failed",
  "errors": [
    { "field": "pincode", "message": "Delivery is not available in this PIN code" }
  ]
}
```

---

## 4. Database Schema Design (8 MongoDB Collections)

All 8 collections reside in MongoDB Atlas via Mongoose schemas with `timestamps: true` (`createdAt`, `updatedAt`).

### 4.1 Entity Relationship Overview

```mermaid
erDiagram
    User ||--o{ Order : "places"
    User ||--o{ Review : "writes"
    Category ||--o{ Product : "contains"
    Product ||--o{ Review : "receives"
    Product ||--o{ Order : "snapshotted_in_items"
    Coupon ||--o{ Order : "applied_to"
    DeliveryArea ||--o{ Order : "governs_delivery_of"
    BusinessSettings {
        string singletonKey
        string activeTagline
    }
```

### 4.2 Collection Definitions

#### 1. `User` (`users`)
Stores both customers and administrators using role-based separation.

| Field | Type & Constraints | Description |
| :--- | :--- | :--- |
| `name` | `String`, required, trim | Full name of customer or admin |
| `phone` | `String`, required, unique, trim | Primary mobile number (validated Indian 10-digit format) |
| `email` | `String`, unique, sparse, lowercase, trim | Optional customer email / admin email |
| `passwordHash` | `String`, required, `select: false` | Salted `bcryptjs` hash |
| `role` | `String`, enum: `['customer', 'admin']`, default: `'customer'` | Access control role |
| `savedAddresses` | `[{ label, recipientName, phone, streetAddress, landmark, areaName, pincode, isDefault }]` | Reusable customer delivery addresses |
| `isActive` | `Boolean`, default: `true` | Allows admin account suspension without deleting historical orders |

- **Indexes:** Unique `{ phone: 1 }`; unique sparse `{ email: 1 }`; `{ role: 1, isActive: 1 }`.

#### 2. `Category` (`categories`)
Organizes sweets, namkeen, snacks, and seasonal items cleanly.

| Field | Type & Constraints | Description |
| :--- | :--- | :--- |
| `name` | `String`, required, unique, trim | Category display name |
| `slug` | `String`, required, unique, lowercase | URL slug powering `/category/:slug` |
| `description` | `String` | Short category summary |
| `image` | `{ url: String, publicId: String }` | Cloudinary image metadata |
| `displayOrder` | `Number`, default: `0` | Controls storefront sort order |
| `isActive` | `Boolean`, default: `true` | Toggles category visibility |

- **Indexes:** Unique `{ slug: 1 }`; `{ isActive: 1, displayOrder: 1 }`.

#### 3. `Product` (`products`)
Supports sweet-shop weight variants, freshness/shelf-life metadata, dietary indicators, and variant-level stock.

| Field | Type & Constraints | Description |
| :--- | :--- | :--- |
| `name` | `String`, required, trim | Product name |
| `slug` | `String`, required, unique, lowercase | URL slug powering `/product/:slug` |
| `categoryId` | `ObjectId`, ref `'Category'`, required | Parent category reference |
| `description` | `String`, required | Rich product description |
| `images` | `[{ url: String, publicId: String, alt: String }]` | Ordered product image gallery |
| `weightVariants` | `[{ weightLabel, price, stock, isAvailable, sku }]` | Array of weight tiers (e.g., placeholder `250g`, `500g`, `1kg`); `price >= 0`, `stock >= 0` integer, `isAvailable: Boolean`, optional sparse `sku` |
| `freshness` | `{ shelfLife: String, storageInstructions: String, preparationNote: String }` | Shelf-life window & storage rules |
| `dietary` | `{ isPureVeg: Boolean, ingredients: [String], allergens: [String] }` | Dietary & allergen disclosures (dairy, ghee, nuts) |
| `isFeatured` | `Boolean`, default: `false` | Featured flag for `/` Home Page showcase |
| `isAvailable` | `Boolean`, default: `true` | Master product availability switch |

- **Indexes:** Unique `{ slug: 1 }`; `{ categoryId: 1, isAvailable: 1 }`; `{ isFeatured: 1, isAvailable: 1 }`; text index `{ name: 'text', description: 'text' }` for search.

#### 4. `Order` (`orders`)
Stores immutable item/price snapshots, dual fulfillment details, Razorpay/COD state, and the 7-state audit trail.

| Field | Type & Constraints | Description |
| :--- | :--- | :--- |
| `orderNumber` | `String`, required, unique | Human-readable tracking ID (e.g., `RSS-20261214-0001`) |
| `userId` | `ObjectId`, ref `'User'`, nullable | Linked registered customer (`null` if guest order) |
| `guestInfo` | `{ name: String, phone: String, email: String }` | Contact snapshot for guest orders & notifications |
| `items` | `[{ productId, variantId, productName, weightLabel, unitPrice, quantity, lineTotal, image }]` | Immutable order-time snapshot preserving exact variant weight and price |
| `fulfillmentType` | `String`, enum: `['Home Delivery', 'Store Pickup']`, required | Delivery vs. counter pickup selector |
| `deliveryAddress` | `{ recipientName, phone, streetAddress, landmark, areaName, pincode, deliveryAreaId }` | Populated when `fulfillmentType === 'Home Delivery'` |
| `scheduledSlot` | `{ date: String, timeWindow: String }` | Optional requested delivery/pickup window |
| `pricing` | `{ subtotal: Number, discount: Number, deliveryCharge: Number, totalAmount: Number }` | Authoritative backend-computed totals in INR |
| `couponCode` | `String`, uppercase, nullable | Applied promotional code snapshot |
| `payment` | `{ method: 'COD' \| 'Razorpay', status: 'Pending' \| 'Paid' \| 'Failed' \| 'Refunded', razorpayOrderId: String, razorpayPaymentId: String, razorpaySignature: String }` | Payment method and Razorpay verification artifacts |
| `orderStatus` | `String`, enum: `['Placed', 'Confirmed', 'Preparing', 'Ready for Pickup', 'Out for Delivery', 'Delivered', 'Cancelled']`, default: `'Placed'` | Current canonical lifecycle state |
| `statusHistory` | `[{ status: String, timestamp: Date, updatedBy: ObjectId, note: String }]` | Chronological timeline displayed on `/track-order` and `/admin/orders` |
| `cancellationReason` | `String` | Reason recorded when order enters `Cancelled` |

- **Indexes:** Unique `{ orderNumber: 1 }`; `{ userId: 1, createdAt: -1 }`; `{ orderStatus: 1, createdAt: -1 }`; `{ 'guestInfo.phone': 1, orderNumber: 1 }`; `{ 'payment.razorpayOrderId': 1 }`.

#### 5. `Review` (`reviews`)
Captures moderated customer product feedback.

| Field | Type & Constraints | Description |
| :--- | :--- | :--- |
| `userId` | `ObjectId`, ref `'User'`, required | Author account |
| `productId` | `ObjectId`, ref `'Product'`, required | Reviewed product |
| `orderId` | `ObjectId`, ref `'Order'`, optional | Verifies purchase context |
| `customerName` | `String`, required | Display name snapshot |
| `rating` | `Number`, required, min `1`, max `5` | Star rating |
| `comment` | `String`, trim | Written review |
| `isApproved` | `Boolean`, default: `false` | Admin moderation flag before public display |

- **Indexes:** `{ productId: 1, isApproved: 1, createdAt: -1 }`; `{ userId: 1, productId: 1 }`.

#### 6. `Coupon` (`coupons`)
Drives promotional discounts managed under `/admin/offers`.

| Field | Type & Constraints | Description |
| :--- | :--- | :--- |
| `code` | `String`, required, unique, uppercase, trim | Promo code entered by customer |
| `discountType` | `String`, enum: `['percentage', 'flat']`, required | Calculation strategy |
| `discountValue` | `Number`, required, min `0` | Percentage (`1–100`) or flat INR amount |
| `minOrderAmount` | `Number`, default: `0` | Minimum cart subtotal required |
| `maxDiscount` | `Number`, nullable | Maximum INR cap for percentage coupons |
| `validFrom` | `Date`, required | Activation timestamp |
| `validUntil` | `Date`, required | Expiration timestamp |
| `usageLimit` | `Number`, nullable | Maximum global redemptions (`null` = unlimited) |
| `usedCount` | `Number`, default: `0` | Atomic redemption counter |
| `isActive` | `Boolean`, default: `true` | Admin kill-switch |

- **Indexes:** Unique `{ code: 1 }`; `{ isActive: 1, validFrom: 1, validUntil: 1 }`.

#### 7. `DeliveryArea` (`deliveryareas`)
Defines owner-approved serviceable localities around Chunar, Mirzapur, UP.

| Field | Type & Constraints | Description |
| :--- | :--- | :--- |
| `areaName` | `String`, required, trim | Locality / ward / town name |
| `pincode` | `String`, required, trim | 6-digit postal PIN code |
| `deliveryCharge` | `Number`, required, min `0` | Standard INR delivery fee for this zone |
| `freeDeliveryThreshold` | `Number`, nullable | Subtotal above which delivery fee becomes `₹0` |
| `minOrderAmount` | `Number`, default: `0` | Zone-specific minimum order subtotal |
| `estimatedTime` | `String` | Expected delivery window description |
| `isServiceable` | `Boolean`, default: `true` | Enables/pauses delivery to this area |

- **Indexes:** `{ pincode: 1, isServiceable: 1 }`; unique compound `{ areaName: 1, pincode: 1 }`.

#### 8. `BusinessSettings` (`businesssettings` — Singleton Collection)
Centralizes all owner-confirmed operational policies so code never hardcodes business parameters.

| Field Group | Fields | Description |
| :--- | :--- | :--- |
| **Identity** | `singletonKey` (unique `'DEFAULT'`), `shopName`, `activeTagline` | Stores confirmed shop name and owner-chosen tagline |
| **Contact & Hours** | `contact: { phone, whatsappNumber, email, addressLine }`, `operatingHours: { summary, openTime, closeTime, weeklyOff, holidayNote }` | Populates `/contact`, header/footer, and pickup notices |
| **Location** | `mapCoordinates: { lat, lng, googleMapsUrl }` | Exact Google Maps pin near Chunar Tehsil / Kachari |
| **Store Pickup** | `pickupSettings: { isPickupEnabled, leadTimeMinutes, instructions, minPickupOrderAmount }` | Controls pickup availability and readiness lead times |
| **Delivery & Bulk** | `deliveryDefaults: { globalMinOrderAmount, bulkOrderThresholdNote }` | Fallback minimum order and bulk-order guidance |
| **Payments & Policies** | `codRules: { isCodEnabled, maxCodAmount, restrictedNotice }`, `cancellationPolicy: { allowCustomerCancel, cutoffStatus, policyText }`, `refundPolicyText` | Configurable COD ceiling and customer cancellation cutoff |
| **Compliance** | `legalInfo: { fssaiNumber, gstNumber }` | Optional statutory disclosures shown in footer/invoices |

---

## 5. REST API Architecture (`/api/v1`)

All API routes are versioned under `/api/v1` and accept/return JSON (except `POST /api/v1/admin/upload` which accepts `multipart/form-data`).

### 5.1 Public & Customer Endpoints

| Group | Method & Endpoint | Access | Responsibility |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/v1/health` | Public | Server liveness and MongoDB connectivity check |
| **Public Settings** | `GET /api/v1/settings/public` | Public | Returns non-sensitive `BusinessSettings` (hours, map pin, tagline, policies) |
| **Auth** | `POST /api/v1/auth/register` | Public | Registers new customer account (`role: 'customer'`) |
| **Auth** | `POST /api/v1/auth/login` | Public | Authenticates customer and returns JWT + user profile |
| **Auth** | `POST /api/v1/auth/admin/login` | Public | Authenticates admin (`role === 'admin'`); rejects customer accounts |
| **Auth** | `GET /api/v1/auth/me` | Authenticated | Returns current user/admin profile |
| **Auth** | `POST /api/v1/auth/logout` | Authenticated | Clears session state / auth cookie |
| **Users** | `GET /api/v1/users/profile` | Customer | Fetch customer profile and saved addresses |
| **Users** | `PATCH /api/v1/users/profile` | Customer | Update name/email/password |
| **Users** | `POST /api/v1/users/addresses` | Customer | Add saved delivery address |
| **Users** | `PATCH /api/v1/users/addresses/:addressId` | Customer | Update saved address or default flag |
| **Users** | `DELETE /api/v1/users/addresses/:addressId` | Customer | Remove saved address |
| **Categories** | `GET /api/v1/categories` | Public | List active categories sorted by `displayOrder` |
| **Categories** | `GET /api/v1/categories/:slug` | Public | Get active category detail by slug |
| **Products** | `GET /api/v1/products` | Public | Filterable/searchable catalogue (`q`, `category`, `featured`, `inStock`, `sort`, pagination) |
| **Products** | `GET /api/v1/products/:slug` | Public | Full product detail including weight variants, freshness, dietary metadata |
| **Cart Validation** | `POST /api/v1/cart/validate` | Public / Customer | Recomputes server-side unit prices, checks variant stock, validates coupon, calculates delivery charge & minimum order eligibility |
| **Orders** | `POST /api/v1/orders` | Public / Customer | Creates COD order after atomic stock deduction, COD cap check, and delivery validation |
| **Orders** | `GET /api/v1/orders/my-orders` | Customer | Returns authenticated customer's order history |
| **Orders** | `GET /api/v1/orders/:orderNumber` | Owner / Admin | Fetch full details for a specific order |
| **Orders** | `POST /api/v1/orders/track` | Public | Lookup status timeline by `orderNumber` + customer `phone` verification |
| **Orders** | `PATCH /api/v1/orders/:orderNumber/cancel` | Customer | Cancels order if current `orderStatus` is permitted by `BusinessSettings.cancellationPolicy` |
| **Payments** | `POST /api/v1/payments/razorpay/create-order` | Public / Customer | Validates cart/checkout payload and creates a Razorpay order ID in INR paise |
| **Payments** | `POST /api/v1/payments/razorpay/verify` | Public / Customer | Verifies HMAC SHA-256 signature, atomically deducts stock, persists `Order` with `Paid` status |
| **Payments** | `POST /api/v1/payments/razorpay/webhook` | Razorpay Signed | Asynchronous webhook handler verifying `X-Razorpay-Signature` for payment reconciliation |
| **Coupons** | `GET /api/v1/coupons/active` | Public | Lists currently active, non-expired customer promotions |
| **Coupons** | `POST /api/v1/coupons/apply` | Public / Customer | Validates coupon eligibility and returns calculated discount |
| **Delivery** | `GET /api/v1/delivery/areas` | Public | Lists active serviceable delivery areas, PIN codes, charges, and minimums |
| **Delivery** | `POST /api/v1/delivery/check` | Public | Validates serviceability and calculates delivery fee for given area/PIN + subtotal |
| **Reviews** | `GET /api/v1/reviews/product/:productId` | Public | Returns approved reviews and rating summary for a product |
| **Reviews** | `POST /api/v1/reviews` | Customer | Submits a product review (held as `isApproved: false` if moderation is enabled) |

### 5.2 Admin Endpoints (`/api/v1/admin/*` — Protected by `authMiddleware` + `authorizeRoles('admin')`)

| Group | Method & Endpoint | Responsibility |
| :--- | :--- | :--- |
| **Dashboard** | `GET /api/v1/admin/dashboard` | Order volume by status, revenue summaries, pending pickups/deliveries, low-stock alerts |
| **Media Upload** | `POST /api/v1/admin/upload` | Validates image MIME/size and uploads to Cloudinary, returning `{ url, publicId }` |
| **Products** | `GET`, `POST /api/v1/admin/products` · `PATCH`, `DELETE /api/v1/admin/products/:id` | Full product & weight-variant CRUD |
| **Categories** | `GET`, `POST /api/v1/admin/categories` · `PATCH`, `DELETE /api/v1/admin/categories/:id` | Category CRUD and display ordering |
| **Orders** | `GET /api/v1/admin/orders` · `GET /api/v1/admin/orders/:id` · `PATCH /api/v1/admin/orders/:id/status` | Filter orders, inspect payment/fulfillment details, enforce valid state transitions across the 7 statuses |
| **Inventory** | `GET /api/v1/admin/inventory` · `PATCH /api/v1/admin/inventory/:productId/variants/:variantId` | Fast variant-level stock count and `isAvailable` toggling |
| **Customers** | `GET /api/v1/admin/customers` · `GET /api/v1/admin/customers/:id` · `PATCH /api/v1/admin/customers/:id/status` | View customer directory, order history, and active status |
| **Offers / Coupons** | `GET`, `POST /api/v1/admin/offers` · `PATCH`, `DELETE /api/v1/admin/offers/:id` | Manage promotional coupons & offer windows |
| **Delivery Settings** | `GET`, `POST /api/v1/admin/delivery-areas` · `PATCH`, `DELETE /api/v1/admin/delivery-areas/:id` | Manage serviceable zones, delivery fees, thresholds |
| **Business Settings** | `GET`, `PUT /api/v1/admin/settings` | Update `BusinessSettings` singleton (shop hours, contacts, pickup rules, COD limits, policies, tagline) |
| **Reviews** | `GET /api/v1/admin/reviews` · `PATCH /api/v1/admin/reviews/:id` | Approve or hide submitted product reviews |

### 5.3 Standard HTTP Status Codes
- `200 OK` — Successful read, update, validation, or cancellation
- `201 Created` — Resource or order created
- `400 Bad Request` — Malformed syntax, invalid state transition, or unserviceable area
- `401 Unauthorized` — Missing, expired, or invalid JWT / invalid Razorpay signature
- `403 Forbidden` — Insufficient role privileges (e.g., customer calling `/api/v1/admin/*`)
- `404 Not Found` — Resource or order number does not exist
- `409 Conflict` — Duplicate unique field (`phone`, `slug`, `code`) or insufficient variant stock during checkout
- `422 Unprocessable Entity` — Schema or `express-validator` validation failures
- `500 Internal Server Error` — Unhandled server or upstream integration failure

---

## 6. Authentication, Authorization & Security Strategy

### 6.1 Customer vs. Admin Auth Separation
- **Customer Provisioning:** Customers register publicly via `/register` (`POST /api/v1/auth/register`), which hardcodes `role = 'customer'` server-side regardless of request body fields (mass-assignment protection).
- **Admin Provisioning (No Public Registration):** There is **no** `/admin/register` route or API endpoint. Initial admin accounts are provisioned exclusively via a protected CLI script (`backend/src/scripts/seedAdmin.js`) reading bootstrap credentials from environment variables or secure console input.
- **Dedicated Admin Login:** `POST /api/v1/auth/admin/login` rejects valid customer credentials with `403 Forbidden` so customer sessions cannot enter `/admin/*`.

### 6.2 Cryptography, Access Control & Validation
- **Password Hashing:** `bcryptjs` with minimum cost factor `10`–`12`. `passwordHash` has `select: false` at the Mongoose schema level.
- **JWT & Role Middleware:**
  1. `authMiddleware.js` verifies JWT signature (`JWT_SECRET`), checks expiry, fetches the user, confirms `user.isActive === true`, and attaches `req.user`.
  2. `roleMiddleware.js` (`authorizeRoles('admin')`) enforces strict role boundaries on every `/api/v1/admin/*` router.
- **Input Validation:** Every route validates params, queries, and JSON payloads with `express-validator` + `validateMiddleware.js` before reaching controllers.
- **Atomic Stock Protection:** Order placement uses conditional atomic MongoDB updates (`Product.findOneAndUpdate` matching `_id`, `weightVariants._id`, `weightVariants.isAvailable: true`, and `weightVariants.stock >= quantity` with `$inc: { 'weightVariants.$.stock': -quantity }`) — rolling back or wrapping inside a MongoDB transaction if any item in a multi-item cart fails.
- **Order State Machine Enforcement:** `PATCH /api/v1/admin/orders/:id/status` validates transitions against `fulfillmentType`:
  - `Home Delivery` cannot enter `Ready for Pickup`.
  - `Store Pickup` cannot enter `Out for Delivery`.
  - Terminal states (`Delivered`, `Cancelled`) cannot revert to active preparation states.
- **Secret Isolation:** All sensitive credentials (`MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_API_SECRET`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) live strictly in `.env` on the server host and are never exposed to the React bundle (`VITE_*` variables contain only public identifiers such as `VITE_API_BASE_URL` and `VITE_RAZORPAY_KEY_ID`).

---

## 7. External Integrations Blueprint

### 7.1 Razorpay Online Checkout & Verification Flow
Online payments follow a backend-authoritative two-step verification flow to prevent client-side price tampering or unpaid order creation:

```mermaid
sequenceDiagram
    participant C as Customer (React SPA)
    participant A as Express API (/api/v1)
    participant DB as MongoDB Atlas
    participant R as Razorpay API

    C->>A: POST /payments/razorpay/create-order (cart items, coupon, fulfillment)
    A->>DB: Validate products, variant stock, delivery zone, min order, coupon
    A->>R: Create Razorpay Order (authoritative totalAmount * 100 paise)
    R-->>A: Return razorpayOrderId
    A-->>C: Return razorpayOrderId + public keyId + computed totals
    C->>R: Open Razorpay Checkout UI & complete UPI/Card payment
    R-->>C: Return paymentId, orderId, signature
    C->>A: POST /payments/razorpay/verify (order payload + Razorpay tokens)
    A->>A: Verify HMAC SHA-256 signature with RAZORPAY_KEY_SECRET
    A->>DB: Atomically decrement variant stock, increment coupon usedCount, create Order (Paid, Placed)
    A-->>C: Return orderNumber -> Navigate to /order-success
```

- **Failure / Drop-Off Resilience:** Stock is deducted only upon confirmed COD placement or verified Razorpay signature (and reconciled safely by `POST /api/v1/payments/razorpay/webhook` if the browser closes right after payment capture).

### 7.2 Cloudinary Media Pipeline
- Admin selects an image on `/admin/products` or `/admin/categories` and submits `multipart/form-data` to `POST /api/v1/admin/upload`.
- `uploadMiddleware.js` validates MIME types (`image/jpeg`, `image/png`, `image/webp`) and file size ceiling (e.g., max 5 MB).
- `cloudinaryService.js` streams the image to Cloudinary under structured folders (`ramesh-sweet-shop/products`, `ramesh-sweet-shop/categories`) with automatic format/quality optimization (`f_auto, q_auto`) and returns `{ url, publicId }`.
- When a product image or category is deleted, the backend invokes Cloudinary deletion by `publicId` to avoid orphaned media assets.

### 7.3 Google Maps Location & Directions
- `BusinessSettings.mapCoordinates` stores `{ lat, lng, googleMapsUrl }` for Ramesh Sweet Shop near Chunar Tehsil / Kachari, Chunar, Mirzapur, UP.
- The frontend reads these coordinates via `GET /api/v1/settings/public` to render the interactive map embed on `/contact` and provide a one-tap "Open in Google Maps" directions link for Store Pickup customers on `/checkout` and `/order-success`.

### 7.4 WhatsApp & Email Notification Service Abstraction
- `backend/src/services/notificationService.js` provides an event-driven interface (`notifyOrderPlaced`, `notifyOrderStatusUpdated`, `notifyOrderCancelled`).
- During MVP development (prior to owner confirmation of official phone/WhatsApp Business and email accounts), the service operates as a safe non-blocking adapter that logs structured notification payloads without blocking order creation or throwing errors if external messaging credentials are not yet configured.
- Once owner credentials and provider templates are confirmed, WhatsApp Business API or SMTP/Nodemailer transport plugs cleanly into `notificationService.js` without modifying order controllers.
