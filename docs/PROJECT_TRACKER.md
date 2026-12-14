# Ramesh Sweet Shop — Master Project & Execution Tracker

**Project:** Ramesh Sweet Shop (MERN E-Commerce Storefront & Admin Platform)  
**Location:** Near Chunar Tehsil / Kachari, Chunar, Mirzapur, Uttar Pradesh  
**Language Policy:** JavaScript Only (`.js`, `.jsx` — Zero TypeScript)  
**Baseline Documents:** [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md) · [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md)  

---

## 1. Tracker Legend & Governance Rules

### 1.1 Allowed Status Values
- `Not Started` — Work has not begun yet.
- `In Progress` — Currently being implemented.
- `Testing` — Implementation complete; undergoing verification and checks.
- `Completed` — Deliverable verified against acceptance criteria.
- `Blocked` — Cannot proceed due to missing dependency, failure, or unresolved owner decision.

### 1.2 Allowed Approval Values
- `Pending` — Awaiting human / reviewer inspection and sign-off.
- `Approved` — Reviewed and accepted; subsequent dependent work may proceed.
- `Revision Requested` — Changes required before approval.

### 1.3 Execution Governance Rules
1. **Strict Sequential Gate:** Do **not** advance to the next sub-phase until the current sub-phase passes verification and receives `Approved` status.
2. **JavaScript-Only Mandate:** No TypeScript files or configurations (`tsconfig.json`, `.ts`, `.tsx`) may be introduced in any phase.
3. **Zero Fabricated Business Truth:** Placeholder seed values may be used during development (`Phase 01`–`Phase 17`), but **all 18 Owner Confirmation items** in Section 4 must be explicitly verified before Phase `18.8` sign-off and Phase `19` production launch.

---

## 2. Master Phase Overview (Phase 00 – Phase 19)

**Overall Progress:** `5 / 125` sub-phases completed (`4.0%`) · `1 / 20` phases completed

| Phase | Phase Title | Sub-Phases | Completed | Progress | Status | Owner Approval |
| :-: | :--- | :---: | :---: | :---: | :--- | :--- |
| **00** | Project Initialization & Planning | `00.1` – `00.3` (3) | 3 / 3 | 100% | `Completed` | `Approved` |
| **01** | Workspace Scaffolding & Environment Setup | `01.1` – `01.5` (5) | 2 / 5 | 40% | `In Progress` | `Pending` |
| **02** | Backend Core Infrastructure & Database Connection | `02.1` – `02.3` (3) | 0 / 3 | 0% | `Not Started` | `Pending` |
| **03** | MongoDB Schema & Model Layer (8 Collections) | `03.1` – `03.5` (5) | 0 / 5 | 0% | `Not Started` | `Pending` |
| **04** | Authentication & Role-Based Security API | `04.1` – `04.4` (4) | 0 / 4 | 0% | `Not Started` | `Pending` |
| **05** | Core Catalogue, Delivery, Offers & Order Backend APIs | `05.1` – `05.10` (10) | 0 / 10 | 0% | `Not Started` | `Pending` |
| **06** | Razorpay Payments, Reviews & Notification Hooks | `06.1` – `06.6` (6) | 0 / 6 | 0% | `Not Started` | `Pending` |
| **07** | Frontend Foundation, Contexts, Services & Routing Shell | `07.1` – `07.6` (6) | 0 / 6 | 0% | `Not Started` | `Pending` |
| **08** | Customer Home Page, About & Contact Storefront | `08.1` – `08.5` (5) | 0 / 5 | 0% | `Not Started` | `Pending` |
| **09** | Product Catalogue, Category Pages & Product Detail | `09.1` – `09.6` (6) | 0 / 6 | 0% | `Not Started` | `Pending` |
| **10** | Shopping Cart, Dual-Fulfillment Checkout & Razorpay Flow | `10.1` – `10.9` (9) | 0 / 9 | 0% | `Not Started` | `Pending` |
| **11** | Customer Auth, Order History & Live Order Tracking | `11.1` – `11.5` (5) | 0 / 5 | 0% | `Not Started` | `Pending` |
| **12** | Admin Portal Auth, Dashboard & Catalog CRUD | `12.1` – `12.7` (7) | 0 / 7 | 0% | `Not Started` | `Pending` |
| **13** | Admin Orders, Inventory, Customers, Offers & Settings | `13.1` – `13.6` (6) | 0 / 6 | 0% | `Not Started` | `Pending` |
| **14** | End-to-End Business Logic & Edge Case Hardening | `14.1` – `14.8` (8) | 0 / 8 | 0% | `Not Started` | `Pending` |
| **15** | UI/UX Polish, Responsive Design & Accessibility Audit | `15.1` – `15.6` (6) | 0 / 6 | 0% | `Not Started` | `Pending` |
| **16** | Security, Validation & Performance Optimization | `16.1` – `16.7` (7) | 0 / 7 | 0% | `Not Started` | `Pending` |
| **17** | Comprehensive Automated & Manual QA Testing | `17.1` – `17.8` (8) | 0 / 8 | 0% | `Not Started` | `Pending` |
| **18** | Owner Data Onboarding & Pre-Launch Verification | `18.1` – `18.8` (8) | 0 / 8 | 0% | `Not Started` | `Pending` |
| **19** | Production Deployment, Monitoring & Handover | `19.1` – `19.9` (9) | 0 / 9 | 0% | `Not Started` | `Pending` |

---

## 3. Granular Sub-Phase Execution Checklist (`00.1` – `19.9`)

### Phase 00 – Project Initialization & Planning (`00.1` – `00.3`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `00.1` | Requirement Analysis & Scope Finalization | `Completed` | `Approved` | Verified `docs/PROJECT_REQUIREMENTS.md` (13 customer routes, 9 admin routes, 19 MVP features, 7 statuses, 18 owner confirmations) |
| `00.2` | Technical Architecture Planning | `Completed` | `Approved` | Verified `docs/TECHNICAL_ARCHITECTURE.md` (MERN stack, 8 schemas, `/api/v1` endpoints, security & integrations) |
| `00.3` | Development Tracking Setup | `Completed` | `Approved` | Created and verified `docs/PROJECT_TRACKER.md` covering Phases `00`–`19` (`00.1`–`19.9`) and 18 pre-launch decisions |

### Phase 01 – Workspace Scaffolding & Environment Setup (`01.1` – `01.5`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `01.1` | Root `.gitignore`, README & JavaScript-Only Repo Conventions | `Completed` | `Approved` | Created `frontend/` & `backend/` directories, `.gitignore`, and `README.md` |
| `01.2` | Frontend React + Vite Initialization (`frontend/package.json`, Tailwind, Core Deps) | `Completed` | `Pending` | Initialized JS-only Vite React app (`react@19.3.1`, `vite@8.4.3`, `tailwindcss@4.3.5`, `react-router-dom`, `axios`, `lucide-react`, `framer-motion`); verified `npm run build` & dev server |
| `01.3` | Backend Node.js / Express Initialization (`backend/package.json`, `.env.example`) | `Not Started` | `Pending` | Express, Mongoose, JWT, bcryptjs, express-validator, cors, dotenv |
| `01.4` | Tailwind CSS & Modern Indian Heritage Theme Configuration | `Not Started` | `Pending` | Exact palette tokens + `Playfair Display` & `Inter` font setup |
| `01.5` | Local Dev Proxy, CORS & `/api/v1/health` Smoke Verification | `Not Started` | `Pending` | Verify frontend ↔ backend communication locally |

### Phase 02 – Backend Core Infrastructure & Database Connection (`02.1` – `02.3`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `02.1` | Startup Env Validator (`config/env.js`) & MongoDB Atlas Connection (`config/db.js`) | `Not Started` | `Pending` | Graceful startup failure on invalid DB URI / missing secrets |
| `02.2` | Core Backend Utilities (`asyncHandler`, `ApiError`, `ApiResponse`, `constants`, `orderNumber`) | `Not Started` | `Pending` | Standardized JSON envelopes and canonical 7 order statuses |
| `02.3` | Express App (`app.js`), Global Error Handler (`errorMiddleware.js`) & 404 Guard | `Not Started` | `Pending` | Normalized Mongoose/JWT/validation error handling |

### Phase 03 – MongoDB Schema & Model Layer (`03.1` – `03.5`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `03.1` | `User` & Singleton `BusinessSettings` Mongoose Models | `Not Started` | `Pending` | Role separation (`customer`, `admin`), saved addresses, singleton key |
| `03.2` | `Category` & `Product` Mongoose Models | `Not Started` | `Pending` | `weightVariants`, `freshness`, `dietary`, slug & text search indexes |
| `03.3` | `Order` Mongoose Model | `Not Started` | `Pending` | Item snapshots, `Home Delivery` / `Store Pickup`, COD/Razorpay, `statusHistory` |
| `03.4` | `Review`, `Coupon` & `DeliveryArea` Mongoose Models | `Not Started` | `Pending` | Moderation flags, percentage/flat caps, PIN serviceability |
| `03.5` | Admin Bootstrap Seed (`seedAdmin.js`) & Default `BusinessSettings` Seeder | `Not Started` | `Pending` | CLI-only admin creation (no public `/admin/register`) |

### Phase 04 – Authentication & Role-Based Security API (`04.1` – `04.4`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `04.1` | `bcryptjs` Password Helpers, `authMiddleware.js` & `authorizeRoles` Middleware | `Not Started` | `Pending` | JWT verification + active user check |
| `04.2` | Customer Auth Endpoints (`register`, `login`, `me`, `logout`) | `Not Started` | `Pending` | Server-enforced `role: 'customer'` + `express-validator` |
| `04.3` | Dedicated Admin Auth Endpoint (`POST /api/v1/auth/admin/login`) | `Not Started` | `Pending` | Rejects non-admin users with `403` |
| `04.4` | Customer Profile & Saved Addresses CRUD (`/api/v1/users/*`) | `Not Started` | `Pending` | Default address toggle and address validation |

### Phase 05 – Core Catalogue, Delivery, Offers & Order Backend APIs (`05.1` – `05.10`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `05.1` | Cloudinary Config, Multer Upload Middleware & `POST /api/v1/admin/upload` | `Not Started` | `Pending` | Image MIME/size validation + asset cleanup helper |
| `05.2` | Public & Admin Category APIs (`/api/v1/categories`, `/api/v1/admin/categories`) | `Not Started` | `Pending` | Slug generation and `displayOrder` sorting |
| `05.3` | Public Product Search, Filter, Sort & Detail APIs (`/api/v1/products`) | `Not Started` | `Pending` | Category, featured, stock availability & pagination |
| `05.4` | Admin Product & Weight-Variant CRUD (`/api/v1/admin/products`) | `Not Started` | `Pending` | Variant pricing/stock validation and freshness fields |
| `05.5` | Admin Inventory Control APIs (`/api/v1/admin/inventory`) | `Not Started` | `Pending` | Variant-level stock count and `isAvailable` updates |
| `05.6` | Delivery Areas, Charges & Public/Admin Settings APIs (`/api/v1/delivery`, `/api/v1/settings/public`, `/api/v1/admin/settings`) | `Not Started` | `Pending` | Serviceability checks, free-delivery thresholds, pickup rules |
| `05.7` | Coupons / Offers CRUD & Apply APIs (`/api/v1/coupons`, `/api/v1/admin/offers`) | `Not Started` | `Pending` | Date window, minimum subtotal, usage limit & percentage cap |
| `05.8` | Authoritative Server-Side Cart Validation (`POST /api/v1/cart/validate`) | `Not Started` | `Pending` | Recomputes prices, checks variant stock, delivery & min order |
| `05.9` | COD Order Creation, Atomic Stock Decrement, My Orders & Public Tracking (`/api/v1/orders`) | `Not Started` | `Pending` | Conditional atomic stock deduction + `orderNumber` + phone lookup |
| `05.10` | Admin Orders Lifecycle, Customer Directory & Dashboard KPIs (`/api/v1/admin/orders`, `/customers`, `/dashboard`) | `Not Started` | `Pending` | Enforces valid 7-status delivery vs. pickup transitions |

### Phase 06 – Razorpay Payments, Reviews & Notification Hooks (`06.1` – `06.6`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `06.1` | Razorpay SDK Setup & Create Order Endpoint (`POST /api/v1/payments/razorpay/create-order`) | `Not Started` | `Pending` | Authoritative server-calculated INR paise amount |
| `06.2` | HMAC SHA-256 Payment Verification & Order Creation (`POST /api/v1/payments/razorpay/verify`) | `Not Started` | `Pending` | Timing-safe signature verification + atomic stock deduction |
| `06.3` | Razorpay Webhook Endpoint (`POST /api/v1/payments/razorpay/webhook`) | `Not Started` | `Pending` | `X-Razorpay-Signature` verification for drop-off reconciliation |
| `06.4` | Customer Order Cancellation Cutoff & Refund State (`PATCH /api/v1/orders/:orderNumber/cancel`) | `Not Started` | `Pending` | Enforces `BusinessSettings.cancellationPolicy.cutoffStatus` |
| `06.5` | Product Reviews Submission & Admin Moderation APIs (`/api/v1/reviews`, `/api/v1/admin/reviews`) | `Not Started` | `Pending` | Approved review filtering and rating aggregation |
| `06.6` | Decoupled `notificationService.js` Event Hooks | `Not Started` | `Pending` | Non-blocking WhatsApp/Email hook abstraction |

### Phase 07 – Frontend Foundation, Contexts, Services & Routing Shell (`07.1` – `07.6`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `07.1` | Axios Client (`apiClient.js`), Interceptors & Domain API Services | `Not Started` | `Pending` | Auth header injection and standardized API error parsing |
| `07.2` | Context Providers (`AuthContext.jsx`, `CartContext.jsx`, `ToastContext.jsx`) & Hooks | `Not Started` | `Pending` | `localStorage` variant cart persistence + `/cart/validate` sync |
| `07.3` | Shared UI Component Library (`Button`, `Input`, `Modal`, `Badge`, `Spinner`, `PriceTag`, `EmptyState`) | `Not Started` | `Pending` | Modern Indian Heritage tokens applied uniformly |
| `07.4` | `CustomerLayout.jsx` (Header, Category Nav, Cart Drawer Trigger, Footer) | `Not Started` | `Pending` | Dynamic tagline/contact/hours from `/settings/public` |
| `07.5` | `AdminLayout.jsx` (Responsive Sidebar, Top Bar, Sign-Out) | `Not Started` | `Pending` | Clean navigation across all 8 protected admin sections |
| `07.6` | Route Configuration (`AppRoutes.jsx`, `ProtectedRoute.jsx`, `AdminRoute.jsx`) | `Not Started` | `Pending` | Maps all 13 customer routes and 9 admin routes |

### Phase 08 – Customer Home Page, About & Contact Storefront (`08.1` – `08.5`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `08.1` | Home Page (`/`) Hero Banner & Heritage Brand Positioning | `Not Started` | `Pending` | Tagline display + primary shop/pickup CTAs |
| `08.2` | Home Page Featured Categories, Featured Sweets & Active Offers Banner | `Not Started` | `Pending` | Live data from `/categories`, `/products`, `/coupons/active` |
| `08.3` | Home Page Fulfillment Highlights (Home Delivery & Store Pickup) & Quality Trust Strip | `Not Started` | `Pending` | Pure veg, fresh daily prep, Chunar location context |
| `08.4` | About Us Page (`/about`) | `Not Started` | `Pending` | Placeholder-safe copy slot awaiting owner story |
| `08.5` | Contact & Location Page (`/contact`) with Google Maps Embed & Shop Info | `Not Started` | `Pending` | Driven dynamically by `BusinessSettings` |

### Phase 09 – Product Catalogue, Category Pages & Product Detail (`09.1` – `09.6`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `09.1` | `ProductCard.jsx` with Base Weight Price, Freshness Tag & Out-of-Stock State | `Not Started` | `Pending` | Quick view / add-to-cart interaction |
| `09.2` | Full Catalogue Page (`/shop`) with Search, Category/Stock Filters & Sort | `Not Started` | `Pending` | Debounced query + URL search param sync |
| `09.3` | Category Listing Page (`/category/:slug`) | `Not Started` | `Pending` | Category header banner + filtered product grid |
| `09.4` | Product Detail Page (`/product/:slug`) Gallery & Interactive `WeightSelector.jsx` | `Not Started` | `Pending` | Dynamic price, SKU, stock count & quantity bounds per weight |
| `09.5` | Freshness, Shelf-Life, Storage & Allergen UI (`FreshnessBadge.jsx`) | `Not Started` | `Pending` | Surfaces shelf-life and dietary disclosures clearly |
| `09.6` | Customer Product Reviews Section & Review Form | `Not Started` | `Pending` | Displays approved reviews; logged-in submission |

### Phase 10 – Shopping Cart, Dual-Fulfillment Checkout & Razorpay Flow (`10.1` – `10.9`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `10.1` | Slide-Out `CartDrawer.jsx` & Instant Header Cart Counter | `Not Started` | `Pending` | Quick quantity adjustments and `/cart` / `/checkout` shortcuts |
| `10.2` | Shopping Cart Page (`/cart`) with Variant Line Items & Subtotal Breakdown | `Not Started` | `Pending` | Separate line items per `(productId, weightLabel)` |
| `10.3` | Coupon / Offer Code Application & Removal UI | `Not Started` | `Pending` | Live discount calculation and invalid-code messages |
| `10.4` | Live `/cart/validate` Synchronization & Out-of-Stock Conflict Resolution | `Not Started` | `Pending` | Highlights changed prices or unavailable variants before checkout |
| `10.5` | Checkout Page (`/checkout`) Fulfillment Toggle (`Home Delivery` vs. `Store Pickup`) | `Not Started` | `Pending` | Dynamic pickup lead-time and Chunar shop instructions |
| `10.6` | Delivery Address Form, Saved Address Selector & Serviceable PIN/Area Check | `Not Started` | `Pending` | Prompts Store Pickup fallback if PIN is unserviceable |
| `10.7` | Minimum Order Threshold Indicator & Dynamic Delivery Charge Calculation | `Not Started` | `Pending` | Displays free-delivery progress and blocks under-minimum submission |
| `10.8` | Payment Selector (COD Cap Check + Razorpay Checkout Modal Integration) | `Not Started` | `Pending` | Triggers `/payments/razorpay/create-order` & `/verify` |
| `10.9` | Order Success Page (`/order-success`) | `Not Started` | `Pending` | Displays `orderNumber`, fulfillment instructions & `/track-order` link |

### Phase 11 – Customer Auth, Order History & Live Order Tracking (`11.1` – `11.5`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `11.1` | Customer Login Page (`/login`) | `Not Started` | `Pending` | Form validation, return-URL redirect & error feedback |
| `11.2` | Customer Registration Page (`/register`) | `Not Started` | `Pending` | Validated name, 10-digit phone, optional email & password |
| `11.3` | Customer Order History Page (`/my-orders`) & Order Detail Modal | `Not Started` | `Pending` | Item snapshots, payment badges & status indicators |
| `11.4` | Customer Order Cancellation Action & Confirmation Dialog | `Not Started` | `Pending` | Respects owner-configured `cutoffStatus` |
| `11.5` | Public Order Tracking Page (`/track-order`) & `OrderTimeline.jsx` | `Not Started` | `Pending` | Tracks all 7 states cleanly for Delivery & Pickup flows |

### Phase 12 – Admin Portal Auth, Dashboard & Catalog CRUD (`12.1` – `12.7`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `12.1` | Admin Login Page (`/admin/login`) | `Not Started` | `Pending` | Role-isolated sign-in rejecting customer tokens |
| `12.2` | Admin Dashboard (`/admin/dashboard`) KPI Cards, Recent Orders & Low-Stock Alerts | `Not Started` | `Pending` | Live metrics from `/api/v1/admin/dashboard` |
| `12.3` | Category Management Page (`/admin/categories`) | `Not Started` | `Pending` | Create, edit, reorder, toggle active & upload image |
| `12.4` | Product Management Table (`/admin/products`) with Search & Category Filters | `Not Started` | `Pending` | Overview of variants, base prices & availability |
| `12.5` | Product Form & Dynamic `VariantEditor.jsx` (Weight Tiers, Prices, Stock, SKUs) | `Not Started` | `Pending` | Add/remove multiple weight variants cleanly |
| `12.6` | Product Freshness, Dietary/Allergen & Cloudinary Multi-Image Uploader | `Not Started` | `Pending` | Full metadata coverage per sweet |
| `12.7` | Product Deletion & Master Availability Toggle Verification | `Not Started` | `Pending` | Confirms safe cleanup of Cloudinary assets |

### Phase 13 – Admin Orders, Inventory, Customers, Offers & Settings (`13.1` – `13.6`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `13.1` | Admin Orders Page (`/admin/orders`) Queue, Filters & Detail Inspector | `Not Started` | `Pending` | Filter by status, `fulfillmentType`, payment method |
| `13.2` | `StatusUpdater.jsx` Order Lifecycle Transition UI | `Not Started` | `Pending` | Shows valid next states per Delivery vs. Pickup order |
| `13.3` | Admin Inventory Page (`/admin/inventory`) Fast Stock & Out-of-Stock Controls | `Not Started` | `Pending` | Inline stock updates per variant without editing full product |
| `13.4` | Admin Customers Page (`/admin/customers`) Directory & Order History View | `Not Started` | `Pending` | Search customers and toggle `isActive` status |
| `13.5` | Admin Offers Page (`/admin/offers`) Coupon CRUD & Active Scheduling | `Not Started` | `Pending` | Flat/percentage rules, caps, usage counters |
| `13.6` | Admin Delivery & Store Settings (`/admin/delivery-settings`) | `Not Started` | `Pending` | `DeliveryArea` management + `BusinessSettings` configuration form |

### Phase 14 – End-to-End Business Logic & Edge Case Hardening (`14.1` – `14.8`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `14.1` | Concurrent Checkout & Atomic Variant Stock Race-Condition Verification | `Not Started` | `Pending` | Ensure stock cannot go negative under simultaneous orders |
| `14.2` | Minimum Order Value & Non-Serviceable PIN Boundary Testing | `Not Started` | `Pending` | Verify server + UI enforcement across both thresholds |
| `14.3` | Coupon Expiry, Usage Limit & Max Discount Cap Edge Cases | `Not Started` | `Pending` | Verify atomic `usedCount` increment & rollback on failure |
| `14.4` | Razorpay Payment Failure, Tampered Signature & Webhook Idempotency Testing | `Not Started` | `Pending` | Verify invalid signatures never create `Paid` orders |
| `14.5` | COD Maximum Limit & Invalid Status Transition Guardrails | `Not Started` | `Pending` | Verify Pickup cannot enter `Out for Delivery` and vice versa |
| `14.6` | Customer Cancellation Window & Stock Restoration Verification | `Not Started` | `Pending` | Verify inventory restores cleanly upon eligible cancellation |
| `14.7` | Guest vs. Logged-In Checkout & Stale `localStorage` Cart Recovery | `Not Started` | `Pending` | Handle deleted products/variants gracefully |
| `14.8` | React Error Boundaries, Loading Skeletons & Network Retry UX | `Not Started` | `Pending` | Zero blank screens on API timeouts |

### Phase 15 – UI/UX Polish, Responsive Design & Accessibility Audit (`15.1` – `15.6`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `15.1` | Mobile Viewport Audit (`320px`–`480px`) Across All Customer Pages | `Not Started` | `Pending` | Verify thumb-friendly weight selectors, cart & checkout |
| `15.2` | Tablet & Desktop Responsiveness Audit for Customer & Admin Portals | `Not Started` | `Pending` | Verify tables/modals scale cleanly |
| `15.3` | Modern Indian Heritage Design System Compliance Audit | `Not Started` | `Pending` | Audit exact hex tokens, `Playfair Display` & `Inter` usage |
| `15.4` | Framer Motion Transitions & `prefers-reduced-motion` Support | `Not Started` | `Pending` | Smooth, non-janky UI polish |
| `15.5` | Keyboard Navigation, ARIA Labels, Focus States & WCAG Contrast Audit | `Not Started` | `Pending` | Verify `#5A3E2B` / `#FFFFFF` contrast ratios |
| `15.6` | Empty States, Fallback Images & INR Currency Formatting Audit | `Not Started` | `Pending` | Consistent `₹` formatting and clear empty-cart/order states |

### Phase 16 – Security, Validation & Performance Optimization (`16.1` – `16.7`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `16.1` | `express-validator` Input Sanitization & Mass-Assignment Audit | `Not Started` | `Pending` | Audit every public & admin endpoint |
| `16.2` | Rate Limiting (`express-rate-limit`), Helmet Security Headers & CORS Hardening | `Not Started` | `Pending` | Protect auth, tracking & payment endpoints from abuse |
| `16.3` | Environment Secret Isolation & Frontend Bundle Leak Audit | `Not Started` | `Pending` | Confirm zero secret keys in `frontend/dist` |
| `16.4` | MongoDB Index & Query Plan Audit (`explain()`) | `Not Started` | `Pending` | Verify indexed product search, order lookup & admin filters |
| `16.5` | Cloudinary Delivery Optimization (`f_auto, q_auto`) & Image Lazy Loading | `Not Started` | `Pending` | Fast mobile storefront loading |
| `16.6` | Route-Level Code Splitting (`React.lazy` / `Suspense`) & Bundle Size Check | `Not Started` | `Pending` | Split admin bundle from customer storefront bundle |
| `16.7` | Lighthouse Performance, Accessibility & Best Practices Baseline | `Not Started` | `Pending` | Document scores prior to QA phase |

### Phase 17 – Comprehensive Automated & Manual QA Testing (`17.1` – `17.8`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `17.1` | Backend Unit Tests (Pricing, Coupons, Delivery Fees, State Machine) | `Not Started` | `Pending` | Pure business logic test suite |
| `17.2` | Backend API Integration Tests (Auth, RBAC, Catalogue, Cart Validation, Orders) | `Not Started` | `Pending` | Full route coverage against test DB |
| `17.3` | Razorpay Verification & Webhook Integration Tests | `Not Started` | `Pending` | Valid & tampered HMAC signature assertions |
| `17.4` | Frontend Component & Context Tests (`CartContext`, `WeightSelector`, Checkout Forms) | `Not Started` | `Pending` | Verify weight-tier cart math and validation UI |
| `17.5` | E2E QA Scenario 1: Browse → Weight Variant → Home Delivery COD → Track Order | `Not Started` | `Pending` | Full customer journey pass |
| `17.6` | E2E QA Scenario 2: Store Pickup → Razorpay Test Payment → Order Success → Cancel | `Not Started` | `Pending` | Full online-payment & pickup journey pass |
| `17.7` | E2E QA Scenario 3: Admin Catalog CRUD → Inventory Toggle → Order Fulfillment | `Not Started` | `Pending` | Full admin workflow pass |
| `17.8` | Cross-Browser QA (Chrome, Edge, Mobile Browsers) & Bug Fix Closure | `Not Started` | `Pending` | Zero open critical/high defects |

### Phase 18 – Owner Data Onboarding & Pre-Launch Verification (`18.1` – `18.8`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `18.1` | Onboard Owner Decisions: Final Tagline, Shop Story, Legal Info & Phone/WhatsApp | `Not Started` | `Pending` | Resolves Owner Items #5, #18 |
| `18.2` | Onboard Owner Decisions: Exact Address, Google Maps Pin & Operating Hours | `Not Started` | `Pending` | Resolves Owner Items #6, #7 |
| `18.3` | Onboard Owner Decisions: Final Product Catalogue, Categories, Weight Tiers & Prices | `Not Started` | `Pending` | Resolves Owner Items #1, #2, #3 |
| `18.4` | Onboard Owner Decisions: Authentic Product & Shop Photography via Cloudinary | `Not Started` | `Pending` | Resolves Owner Item #4 (removes all placeholder visuals) |
| `18.5` | Onboard Owner Decisions: Product Shelf-Life, Storage & Allergen Disclosures | `Not Started` | `Pending` | Resolves Owner Item #16 |
| `18.6` | Onboard Owner Decisions: Serviceable Delivery Areas, Charges, Min Order & Pickup Rules | `Not Started` | `Pending` | Resolves Owner Items #8, #9, #10, #11 |
| `18.7` | Onboard Owner Decisions: COD Rules, Razorpay Live KYC, Cancellation, Refund & Bulk Rules | `Not Started` | `Pending` | Resolves Owner Items #12, #13, #14, #15, #17 |
| `18.8` | Final Pre-Launch Content & Placeholder Removal Sign-Off Gate | `Not Started` | `Pending` | Verify all 18 Owner Confirmations are `Confirmed` |

### Phase 19 – Production Deployment, Monitoring & Handover (`19.1` – `19.9`)
| Sub-Phase ID | Task / Deliverable | Status | Approval | Notes / Verified Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `19.1` | Production MongoDB Atlas Cluster, Network Security & Automated Backups | `Not Started` | `Pending` | Separate production database from dev/staging |
| `19.2` | Production Cloudinary Folders & Live Razorpay Keys + Webhook Registration | `Not Started` | `Pending` | Switch from Razorpay test mode to live credentials |
| `19.3` | Deploy Express API to Render & Verify `/api/v1/health` | `Not Started` | `Pending` | Confirm all production `.env` variables loaded |
| `19.4` | Deploy React SPA to Vercel (`vercel.json` SPA Rewrites) | `Not Started` | `Pending` | Verify client-side routes refresh cleanly |
| `19.5` | Custom Domain, SSL Certificates & Production CORS Origin Lock | `Not Started` | `Pending` | Restrict API CORS strictly to production domain |
| `19.6` | Production Admin Seeding & Initial `BusinessSettings` Live Verification | `Not Started` | `Pending` | Secure admin credentials rotated for owner |
| `19.7` | Live Production Smoke Test (Storefront, Delivery/Pickup Checkout, Tracking, Admin) | `Not Started` | `Pending` | End-to-end verification in production environment |
| `19.8` | Uptime Monitoring, Error Alerts & Database Backup Verification | `Not Started` | `Pending` | Configure health ping alerts |
| `19.9` | Owner Admin Portal Walkthrough, Operations Runbook & Final Handover | `Not Started` | `Pending` | Project completion sign-off |

---

## 4. Pre-Launch Owner Decisions Tracker (18 Items)

All **18 business decisions** below originate from [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md#L185-L209) and **must be confirmed by the shop owner** before Phase `18.8` sign-off and production launch.

| # | Decision Item | Required Owner Input | Target Phase | Status | Confirmed Value / Reference |
| :-: | :--- | :--- | :---: | :--- | :--- |
| **1** | Full Product Catalogue & Categories | Exact list of sweets, namkeen, snacks, seasonal items & categories | `18.3` | `Pending` | *Awaiting owner confirmation* |
| **2** | Real Product Prices | Exact INR selling prices (and optional MRP/discounts) per variant | `18.3` | `Pending` | *Awaiting owner confirmation* |
| **3** | Weight Tiers & Unit Options | Supported packs (`250g`, `500g`, `1kg`, `100g`, `2kg`, piece/box) per product | `18.3` | `Pending` | *Awaiting owner confirmation* |
| **4** | Real Product & Shop Photography | High-res authentic photos of sweets, packaging & Chunar shopfront | `18.4` | `Pending` | *Awaiting owner confirmation* |
| **5** | Phone & WhatsApp Numbers | Official customer phone, WhatsApp Business number & email (if any) | `18.1` | `Pending` | *Awaiting owner confirmation* |
| **6** | Shop Operating Hours | Opening/closing times, weekly off days & festival hours | `18.2` | `Pending` | *Awaiting owner confirmation* |
| **7** | Exact Address & Google Maps Pin | Full street address near Chunar Tehsil / Kachari & verified GPS coordinates | `18.2` | `Pending` | *Awaiting owner confirmation* |
| **8** | Serviceable Delivery Areas | Approved localities, wards, villages, PIN codes & radius limit | `18.6` | `Pending` | *Awaiting owner confirmation* |
| **9** | Delivery Charges & Free-Delivery Rules | Flat vs. zone-based charges & free-delivery threshold (if any) | `18.6` | `Pending` | *Awaiting owner confirmation* |
| **10** | Minimum Order Amount | Minimum subtotal for Home Delivery (and Store Pickup if applicable) | `18.6` | `Pending` | *Awaiting owner confirmation* |
| **11** | Store Pickup Timings & Lead Time | Preparation lead time and daily counter pickup window | `18.6` | `Pending` | *Awaiting owner confirmation* |
| **12** | Cash on Delivery (COD) Rules | Area eligibility, max COD order limit & large/perishable restrictions | `18.7` | `Pending` | *Awaiting owner confirmation* |
| **13** | Online Payment (Razorpay) Rules | Live merchant KYC/keys, supported payment methods & settlement flow | `18.7` | `Pending` | *Awaiting owner confirmation* |
| **14** | Order Cancellation Policy | Cutoff order status and customer vs. admin cancellation terms | `18.7` | `Pending` | *Awaiting owner confirmation* |
| **15** | Refund & Replacement Policy | Refund timeline for cancelled online orders & quality/damage policy | `18.7` | `Pending` | *Awaiting owner confirmation* |
| **16** | Product Shelf-Life & Allergen Info | Exact shelf life, refrigeration rules & nut/dairy/ghee disclosures | `18.5` | `Pending` | *Awaiting owner confirmation* |
| **17** | Bulk, Party & Festive Order Rules | Bulk quantity threshold, advance notice requirement & deposit policy | `18.7` | `Pending` | *Awaiting owner confirmation* |
| **18** | Final Brand Tagline, Story & Legal Info | Selection between *"Har Khushi Mein Mithaas."* and *"Har Mithaas Mein Apnapan."*, real shop story & FSSAI/GST info | `18.1` | `Pending` | *Awaiting owner confirmation* |

---

## 5. Change & Session Log

| Date | Sub-Phase | Action / Deliverable Summary | Outcome | Notes |
| :--- | :---: | :--- | :--- | :--- |
| 2026-12-14 | `00.1` | Initialized `docs/` and finalized `docs/PROJECT_REQUIREMENTS.md` | `Completed` | Verified 6 core sections, 13 customer + 9 admin routes, 19 MVP features, 7 statuses, and 18 owner confirmations |
| 2026-12-14 | `00.2` | Authored `docs/TECHNICAL_ARCHITECTURE.md` | `Completed` | Verified MERN JavaScript-only topology, 8 MongoDB collections, `/api/v1` endpoints, security & integrations |
| 2026-12-14 | `00.3` | Authored `docs/PROJECT_TRACKER.md` | `Completed` | Established 20-phase (`00.1`–`19.9`) checklist, status/approval governance & 18-item Pre-Launch Owner Tracker |
| 2026-12-14 | `01.1` | Created root directories (`frontend/`, `backend/`), `.gitignore`, and `README.md` | `Completed` | Marked Phase `00` (`00.3`) `Approved`; initialized Phase `01` root layout with no premature `package.json` files |
| 2026-12-14 | `01.2` | Initialized React + Vite + Tailwind CSS frontend (`frontend/`) in JavaScript | `Completed` | Approved `01.1`; installed core frontend deps, verified `npm run build` and Vite dev server (`127.0.0.1:5173`) |
