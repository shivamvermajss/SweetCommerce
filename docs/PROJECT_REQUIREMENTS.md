# Ramesh Sweet Shop — Project Requirements Document

**Document Status:** Finalized Baseline (Phase 00 – Project Initialization & Planning)  
**Sub-Phase:** 00.1 – Requirement Analysis  
**Technology Stack:** MERN Stack (`MongoDB`, `Express.js`, `React`, `Node.js`) — **JavaScript Only (No TypeScript)**  
**Execution Model:** Strict phase-by-phase delivery  

> **Data Integrity & Placeholder Policy:**  
> No unconfirmed shop history, contact numbers, product catalogues, or live prices are treated as verified facts in this document. Any illustrative examples (such as *Kaju Katli* in `250g / 500g / 1kg` weight tiers with sample pricing) are strictly **placeholders** for structural specification and must be replaced with owner-confirmed data prior to production launch.

---

## 1. Business Overview

### 1.1 Shop Identity & Location
- **Brand Name:** Ramesh Sweet Shop
- **Primary Tagline:** *"Har Khushi Mein Mithaas."*
- **Alternative Tagline (Pending Owner Finalization):** *"Har Mithaas Mein Apnapan."*
- **Physical Location:** Near Chunar Tehsil / Kachari, Chunar, Mirzapur, Uttar Pradesh *(Exact full street address and verified Google Maps pin pending owner confirmation)*

### 1.2 Business Model
Ramesh Sweet Shop operates as a **hybrid local retail and digital commerce business** combining:
1. **Physical Sweet Shop:** Walk-in counter serving traditional Indian sweets, namkeen, and snacks near Chunar Tehsil / Kachari.
2. **Online Storefront:** Mobile-first web store enabling customers to browse categories, pick weight variants, check freshness and stock availability, and place orders online.
3. **Home Delivery:** Local delivery to owner-approved serviceable areas around Chunar, Mirzapur (UP), governed by configurable delivery charges and minimum order values.
4. **Store Pickup:** Online ordering with zero-fee counter pickup at the physical shop once the order reaches `Ready for Pickup`.

### 1.3 Core Project Goals
- **Digital Presence with Heritage Trust:** Establish an authentic, welcoming online storefront that preserves the warmth and trust of a traditional Indian sweet shop.
- **Sweet-Shop-Accurate Ordering:** Support weight-based purchasing (`250g`, `500g`, `1kg`, etc.), freshness/shelf-life transparency, and real-time daily stock availability rather than generic unit-only e-commerce flows.
- **Frictionless Payments & Fulfillment:** Offer both **Cash on Delivery (COD)** and online payments via **Razorpay**, alongside clear status tracking across both **Home Delivery** and **Store Pickup**.
- **Self-Service Operations:** Provide shop administrators with complete control over products, categories, weight variants, inventory, offers, order statuses, customers, and delivery settings from a unified admin portal.

---

## 2. Brand & Design System Summary

### 2.1 Visual Direction: "Modern Indian Heritage"
The UI/UX follows a **Modern Indian Heritage** aesthetic — pairing warm, appetizing mithai-inspired hues and classic editorial serif headings with clean white cards, crisp sans-serif readability, and modern mobile e-commerce ergonomics.

### 2.2 Color Palette

| Role | Color Name | Hex Code | Usage Guidelines |
| :--- | :--- | :--- | :--- |
| **Primary Background** | Warm Cream | `#F0E7D6` | Page canvas background, subtle section dividers, warm heritage surface |
| **Primary Dark / Text** | Walnut Brown | `#5A3E2B` | Headings, primary body copy, navigation text, footer surfaces, heritage borders |
| **Freshness & Veg Accent** | Sage Green | `#87A96B` | Freshness badges, pure-vegetarian/ingredient indicators, positive confirmation states |
| **Brand Highlight / CTA** | Amber Glow | `#D5851F` | Primary accents, featured item highlights, festive warmth tags, key interactive elements |
| **Urgency / Festive Offer** | Orange Red | `#EA2E00` | Active offer ribbons, limited-time festive banners, urgent alerts, high-emphasis badges |
| **Surface / Card White** | White | `#FFFFFF` | Product cards, checkout containers, modals, input backgrounds, high-contrast label text |

### 2.3 Typography
- **Headings & Display Font:** `Playfair Display` — Used for hero banners, page titles, category headers, and product names to evoke traditional Indian craftsmanship and festive elegance.
- **Body, UI & Buttons Font:** `Inter` — Used for body copy, weight selection pills, prices (`₹`), cart line items, form fields, buttons, order tracking timelines, and the admin dashboard for crisp readability across screen sizes.

---

## 3. Website Sitemap (Customer & Admin Routes)

### 3.1 Customer Routes (13 Routes)

| Route | Page Name | Access | Primary Purpose |
| :--- | :--- | :--- | :--- |
| `/` | Home Page | Public | Hero showcase, featured categories & sweets, festive highlights, delivery/pickup summary, brand introduction |
| `/shop` | Full Catalogue | Public | Browse all products with search, category/availability filtering, and sorting |
| `/category/:slug` | Category Listing | Public | Dedicated view of products belonging to a specific category slug |
| `/product/:slug` | Product Detail | Public | Product gallery, weight-tier selector, dynamic pricing, shelf-life/freshness info, stock status, add-to-cart |
| `/cart` | Shopping Cart | Public | Review weight-variant items, adjust quantities, apply offers/coupons, check minimum order eligibility |
| `/checkout` | Checkout | Authenticated / Checkout Flow | Choose Home Delivery or Store Pickup, enter/select address, validate delivery zone, select COD or Razorpay |
| `/order-success` | Order Confirmation | Post-Checkout | Display confirmed order reference ID, fulfillment type, payment summary, and tracking link |
| `/my-orders` | Customer Order History | Authenticated | View past and active customer orders with status badges and order details |
| `/track-order` | Order Tracking | Public | Track real-time order progress across the 7 lifecycle states using order details |
| `/about` | About Us | Public | Authentic shop background, location context (Chunar, Mirzapur), quality & hygiene commitments |
| `/contact` | Contact & Location | Public | Shop address near Chunar Tehsil / Kachari, Google Maps pin, phone/WhatsApp, shop hours |
| `/login` | Customer Login | Public (Guest) | Sign in to customer account |
| `/register` | Customer Registration | Public (Guest) | Create a new customer account |

### 3.2 Admin Routes (9 Routes)

| Route | Page Name | Access | Primary Purpose |
| :--- | :--- | :--- | :--- |
| `/admin/login` | Admin Login | Public (Admin Auth) | Dedicated sign-in portal for shop administrators |
| `/admin/dashboard` | Admin Dashboard | Protected (Admin) | Operational summary: total orders, pending fulfillment, revenue overview, low-stock alerts |
| `/admin/products` | Product Management | Protected (Admin) | Full CRUD for products, weight-based pricing tiers, shelf-life metadata, descriptions, and images |
| `/admin/categories` | Category Management | Protected (Admin) | Full CRUD for categories, URL slugs, display ordering, and active/inactive visibility |
| `/admin/orders` | Order Management | Protected (Admin) | View all orders, filter by status/fulfillment/payment, inspect details, advance order statuses |
| `/admin/customers` | Customer Directory | Protected (Admin) | View registered customers, contact details, and associated order histories |
| `/admin/inventory` | Inventory Control | Protected (Admin) | Update stock counts, toggle in-stock/out-of-stock per product or weight variant |
| `/admin/offers` | Offers & Promotions | Protected (Admin) | Create, schedule, activate, and deactivate promotional offers or coupon codes |
| `/admin/delivery-settings` | Delivery & Pickup Settings | Protected (Admin) | Configure serviceable areas, delivery charges, free-delivery thresholds, minimum order value, pickup rules |

---

## 4. MVP Features (Launch Version) vs. Future Enhancements (Post-Launch)

### 4.1 MVP Features — Launch Version (19 Core Features)

1. **Heritage Storefront Landing Page (`/`)** — Responsive home page showcasing the Modern Indian Heritage theme, featured products, top categories, active offers, and Home Delivery / Store Pickup value propositions.
2. **Searchable & Filterable Product Catalogue (`/shop`)** — Full shop listing with keyword search, category filters, availability filters, and price/featured sorting.
3. **Dynamic Category Pages (`/category/:slug`)** — Clean slug-routed category pages driven by admin-managed categories.
4. **Product Detail View with Weight-Based Pricing (`/product/:slug`)** — Interactive weight variant selector (e.g., *illustrative placeholder tiers* `250g`, `500g`, `1kg`) updating price, stock status, and add-to-cart state dynamically.
5. **Freshness, Shelf-Life & Dietary Metadata** — Clear display of shelf-life duration, storage instructions, and pure-vegetarian/ingredient notes on product views.
6. **Live Stock & Availability Enforcement** — Real-time stock indicators on storefront cards/detail pages plus strict server-side stock checks preventing overselling during cart and checkout operations.
7. **Persistent Shopping Cart (`/cart`)** — Add/remove weight-variant items, update item quantities, view subtotal breakdowns, and evaluate minimum order criteria.
8. **Dual-Fulfillment Checkout (`/checkout`)** — Explicit customer choice between **Home Delivery** (address capture + zone validation) and **Store Pickup** (counter pickup near Chunar Tehsil / Kachari with zero delivery fee).
9. **Minimum Order Value & Delivery Zone Validation** — Automated validation against owner-configured minimum order rules and serviceable delivery areas/charges prior to payment.
10. **COD & Online Payments via Razorpay (`/checkout`, `/order-success`)** — Support for Cash on Delivery (subject to owner rules) and Razorpay online checkout (UPI, cards, wallets, net banking) with signature verification and an order confirmation page.
11. **Promotional Offers & Discount Application** — Support for customer-facing offer/coupon discounts managed in `/admin/offers` and validated server-side at checkout.
12. **Customer Authentication & Accounts (`/login`, `/register`)** — Secure customer registration, login, password hashing, and authenticated session management.
13. **Customer Order History & Order Tracking (`/my-orders`, `/track-order`)** — Logged-in order history view plus dedicated order tracking displaying live progress across all 7 canonical order statuses.
14. **About & Contact Pages (`/about`, `/contact`)** — Brand story, shop location near Chunar Tehsil / Kachari, embedded map coordinates, shop hours, and phone/WhatsApp contact options (populated upon owner confirmation).
15. **Protected Admin Portal & Dashboard (`/admin/login`, `/admin/dashboard`)** — Role-restricted admin login and executive summary dashboard displaying daily orders, revenue metrics, pending fulfillments, and stock warnings.
16. **Admin Product & Category CRUD (`/admin/products`, `/admin/categories`)** — End-to-end management of product entries, weight variants, prices, images, shelf-life fields, and category taxonomy.
17. **Admin Order Lifecycle Management (`/admin/orders`)** — Real-time order queue management allowing admins to verify payments, inspect delivery/pickup details, and progress orders through valid status transitions.
18. **Admin Inventory, Customer & Offer Management (`/admin/inventory`, `/admin/customers`, `/admin/offers`)** — Quick stock/availability overrides, customer lookup with order history, and promotional offer administration.
19. **Admin Delivery & Store Pickup Configuration (`/admin/delivery-settings`)** — Self-service configuration of serviceable zones, delivery fees, minimum order thresholds, and pickup operating parameters.

### 4.2 Future Enhancements — Post-Launch Roadmap

The following capabilities are explicitly **excluded from the Phase 1 MVP launch** and reserved for post-launch iterations:

- **Loyalty Points & Rewards Program:** Earn points on completed online/in-store orders, view point balances, and redeem rewards at checkout.
- **Custom Gift Box & Festive Hamper Builder:** Interactive builder allowing customers to pick box sizes, mix-and-match assorted sweets across weights, and include custom gift notes for weddings/festivals.
- **Customer Referral System:** Shareable referral codes/links rewarding both referrer and new customer after an eligible completed order.
- **Multiple Branches / Multi-Location Support:** Branch selector, per-branch menu/inventory segregation, and branch-aware delivery routing beyond the Chunar flagship location.
- **Additional Post-Launch Candidates:** Automated WhatsApp/SMS transactional status alerts, corporate/wholesale bulk quote workflows, scheduled recurring orders, and advanced GST/sales analytics exports.

---

## 5. Sweet-Shop Specific Business Logic

### 5.1 Weight-Based Pricing Tiers
- Unlike standard single-SKU retail products, Indian sweets are sold primarily in weight tiers (and optionally piece/box packs if confirmed by the owner).
- **Data Model Requirement:** Each product supports an array of variant objects containing `weightLabel` (e.g., *illustrative placeholder only*: `250g`, `500g`, `1kg`), `price` (in INR), `stock` / `isAvailable`, and optional `sku`.
- **Illustrative Placeholder Example *(Not Confirmed Pricing)*:**
  - *Placeholder Product:* Kaju Katli
  - *Placeholder Tiers:* `250g` (₹250 placeholder) | `500g` (₹480 placeholder) | `1kg` (₹950 placeholder)
- **Cart Behavior:** Adding `Kaju Katli (250g)` and `Kaju Katli (500g)` creates two distinct line items in the cart, each calculated and stock-checked independently.

### 5.2 Freshness & Shelf-Life Metadata
- Perishable milk/chhena sweets have short consumption windows compared to dry-fruit sweets or namkeen.
- Every product includes structured freshness metadata:
  - **Shelf Life:** Explicit duration or recommended consumption window *(owner-confirmed per item)*.
  - **Storage Guidance:** E.g., room temperature / cool dry place vs. refrigeration required.
  - **Preparation / Dietary Tags:** Pure vegetarian indicator, allergen notices (dairy, ghee, tree nuts/cashew/almond, etc.).
- Displayed clearly on `/product/:slug` to build customer trust and reduce post-delivery spoilage complaints.

### 5.3 Stock Availability Enforcement
- Freshly made batches can sell out mid-day. Inventory must be enforced at **both** UI and API levels:
  - **UI Level:** Out-of-stock variants are clearly labeled and cannot be added to the cart; low-stock warnings can be shown if configured.
  - **Server Level:** On checkout submission (and prior to Razorpay order confirmation / COD order creation), the backend atomically verifies available stock and product/variant active status, rejecting stale cart quantities with clear error messages.
  - **Admin Level:** Admins can immediately mark items or specific weight variants out-of-stock via `/admin/inventory` or `/admin/products`.

### 5.4 Serviceable Delivery Areas & Charges
- **Home Delivery:**
  - Available strictly within owner-confirmed serviceable localities/PIN codes/radius around Chunar, Mirzapur, Uttar Pradesh.
  - Delivery charges (flat rate, area-tiered fees, or free delivery threshold) are retrieved dynamically from `/admin/delivery-settings`.
  - Customers entering an unserviceable location are clearly informed and prompted to switch to **Store Pickup** if convenient.
- **Store Pickup:**
  - Zero (`₹0`) delivery fee.
  - Available for pickup at Ramesh Sweet Shop near Chunar Tehsil / Kachari during owner-confirmed pickup hours.

### 5.5 Minimum Order Value
- Home Delivery orders must meet an owner-defined minimum subtotal (excluding delivery charges) configured in `/admin/delivery-settings`.
- Whether Store Pickup carries a minimum order threshold (or has `₹0` minimum) is configurable in `/admin/delivery-settings` pending owner confirmation.
- The cart (`/cart`) and checkout (`/checkout`) pages display clear guidance showing the remaining amount required if an order falls below the minimum threshold.

### 5.6 Order Statuses & Fulfillment Lifecycle
The system enforces **7 canonical order statuses**:

1. `Placed` — Order recorded in database (upon COD submission or verified Razorpay payment).
2. `Confirmed` — Shop admin reviews item availability and confirms acceptance of the order.
3. `Preparing` — Sweets are being freshly packed / prepared for dispatch or counter pickup.
4. `Ready for Pickup` — *(Store Pickup only)* Order is packed and ready for collection at the shop counter.
5. `Out for Delivery` — *(Home Delivery only)* Order has been handed to delivery personnel en route to the customer.
6. `Delivered` — Order successfully delivered to the customer's address or handed over at the pickup counter.
7. `Cancelled` — Order cancelled (by customer within owner-permitted cancellation rules, or by admin due to stock/operational issues).

**Standard Status Flow:**
- **Home Delivery:** `Placed` → `Confirmed` → `Preparing` → `Out for Delivery` → `Delivered` *(or `Cancelled` prior to delivery completion)*
- **Store Pickup:** `Placed` → `Confirmed` → `Preparing` → `Ready for Pickup` → `Delivered` *(or `Cancelled` prior to pickup completion)*

---

## 6. Pending Owner Confirmations (18-Item Pre-Launch Checklist)

The following **18 business and operational items** must **NOT** be invented or assumed. All 18 items require explicit confirmation from the shop owner before populating production data or launching publicly.

| # | Confirmation Item | Owner Input Required | Impacted Areas / Routes | Handling Until Confirmed | Status |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Full Product Catalogue & Categories** | Complete list of sweets, namkeen, snacks, seasonal/festive items, and category groupings | `/shop`, `/category/:slug`, `/admin/products`, `/admin/categories` | Use clearly labeled sample seed items in dev only | Pending |
| **2** | **Real Product Prices** | Exact INR selling prices (and any MRP/discount prices) for every item and variant | `/shop`, `/product/:slug`, `/cart`, `/checkout`, `/admin/products` | Label any sample prices as placeholders | Pending |
| **3** | **Weight Tiers & Unit Options** | Standard weights (`250g`, `500g`, `1kg`, or `100g`, `2kg`, piece/box packs) supported per product | `/product/:slug`, `/cart`, `/admin/products` | Support flexible variant schema with `250g/500g/1kg` examples | Pending |
| **4** | **Real Product & Shop Photography** | High-resolution, authentic photos of actual sweets, gift boxes, and the Chunar shopfront | `/`, `/shop`, `/product/:slug`, `/about`, `/contact` | Use placeholder visual frames clearly marked pending real photos | Pending |
| **5** | **Phone & WhatsApp Numbers** | Official customer support phone number, WhatsApp Business number, and official email (if any) | `/contact`, footer, `/order-success`, `/track-order` | Omit fake numbers; display `[Owner Phone Pending]` in dev | Pending |
| **6** | **Shop Operating Hours** | Daily opening/closing times, weekly off days (if any), and festive schedule rules | `/contact`, `/checkout` (pickup notice), footer | Display placeholder schedule note pending confirmation | Pending |
| **7** | **Exact Address & Google Maps Pin** | Full street address/landmark details near Chunar Tehsil / Kachari and exact GPS/Google Maps coordinates | `/contact`, `/about`, pickup instructions | Reference "Near Chunar Tehsil / Kachari, Chunar, Mirzapur, UP" only | Pending |
| **8** | **Serviceable Delivery Areas** | Approved localities, wards, villages, PIN codes, or max delivery radius (in km) from Chunar | `/checkout`, `/admin/delivery-settings` | Configurable zone/PIN list in admin settings | Pending |
| **9** | **Delivery Charges & Free-Delivery Rules** | Flat fee vs. distance/zone-based charges, plus minimum spend for free delivery (if offered) | `/cart`, `/checkout`, `/admin/delivery-settings` | Parameterized via `/admin/delivery-settings` | Pending |
| **10** | **Minimum Order Amount** | Minimum order subtotal for Home Delivery (and whether any minimum applies to Store Pickup) | `/cart`, `/checkout`, `/admin/delivery-settings` | Parameterized via `/admin/delivery-settings` | Pending |
| **11** | **Store Pickup Timings & Lead Time** | Earliest pickup readiness window after order placement and daily pickup counter hours | `/checkout`, `/order-success`, `/admin/delivery-settings` | Configurable pickup text/lead time in settings | Pending |
| **12** | **Cash on Delivery (COD) Rules** | COD availability per area, max COD order value limit, and restrictions on large/perishable orders | `/checkout`, `/admin/orders` | Configurable COD toggle/limit | Pending |
| **13** | **Online Payment (Razorpay) Rules** | Razorpay merchant KYC/credentials, supported methods (UPI/Cards/Netbanking), and settlement workflow | `/checkout`, `/order-success`, backend payment service | Use Razorpay test keys in dev; no live keys until onboarding | Pending |
| **14** | **Order Cancellation Policy** | Cutoff stage (e.g., allowed only while `Placed` or before `Preparing`) and customer vs. admin cancellation rules | `/my-orders`, `/track-order`, `/admin/orders` | Document policy placeholder; enforce configurable cutoff | Pending |
| **15** | **Refund & Replacement Policy** | Refund timeline for cancelled online-paid orders and policy for transit damage or quality issues | `/checkout`, `/my-orders`, legal/policy modals | Do not invent refund timelines; await owner policy | Pending |
| **16** | **Product Shelf-Life & Allergen Info** | Exact shelf life, refrigeration requirements, and key ingredient/allergen disclosures (nuts, dairy, ghee) per product | `/product/:slug`, `/admin/products` | Provide structured admin fields; await owner values | Pending |
| **17** | **Bulk, Party & Festive Order Rules** | Quantity thresholds defining a bulk order, advance notice hours/days, and advance deposit rules | `/shop`, `/product/:slug`, `/contact` | Keep standard online cart limits configurable until confirmed | Pending |
| **18** | **Final Brand Tagline, Shop History & Legal Disclosures** | Final choice between *"Har Khushi Mein Mithaas."* and *"Har Mithaas Mein Apnapan."*, authentic founding story for `/about`, and FSSAI/GST display details | `/`, `/about`, footer | Retain both taglines for owner sign-off; avoid invented shop history | Pending |

---

## 7. Phase 00.1 Scope Boundaries & Governance

- **No Code or Package Initialization Yet:** Per strict phase-by-phase execution rules, `package.json`, `frontend/`, and `backend/` are **not** initialized in Phase 00.1 and will begin in **Phase 01**.
- **Strict JavaScript Mandate:** All upcoming frontend (React) and backend (Node.js/Express) implementation phases must use JavaScript exclusively (zero TypeScript).
- **Requirements Sign-Off:** Any changes to routes, order statuses, MVP scope, or design tokens after Phase 00.1 must be updated in this document to maintain a single source of truth.
