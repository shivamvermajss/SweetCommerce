### 1. PROJECT CONTEXT
We are building a full-stack MERN e-commerce website for **Ramesh Sweet Shop** (located near Chunar Tehsil / Kachari, Chunar, Mirzapur, Uttar Pradesh) using JavaScript exclusively (zero TypeScript).
- **Design Direction:** Modern Indian Heritage updated with the **5-Colour Organic Matcha Heritage Palette** (`#F4F1E8` Background, `#C9D6A3` Surface, `#6B8F47` Secondary, `#E8B87A` Accent, `#2F3B24` Primary Text, `#FFFFFF` Card White, `#EA2E00` Critical Alerts).
- **Completed:**
  - Phases `00` through `06` (Foundation, Design System, Layout, Homepage, Shop/Category/Product Pages)
  - Sub-phases `07.1` (`CartItemCard.jsx`, `CartSummaryBox.jsx`, `CartPage.jsx`), `07.2` (`CartContext.jsx`, `useCart.js`), `07.3` (Quantity Management hardening, stock clamping, Clear Cart modal), and `07.4` (`cartPricing.js`, live totals breakdown in `CartContext.jsx` & `CartSummaryBox.jsx`)
  - Global Colour Palette Migration to Organic Matcha Heritage.
- **Current Stage:** Phase 07 – Cart & Customer Shopping Experience (6 sub-phases: `07.1` to `07.6`).

### 2. CURRENT DEVELOPMENT PHASE
**Phase 07 – Cart & Customer Shopping Experience**
**Sub-phase 07.5 – Persistent Cart Storage (`localStorage`)**

### 3. SPECIFIC TASK
Implement safe, versioned **`localStorage` persistence** for the customer shopping cart inside `RAMESH-SWEET-SHOP/frontend/` so cart items and the selected `deliveryMethod` survive page refreshes and browser restarts, gracefully handle corrupted/invalid storage or restricted private-browsing environments, and synchronize across open browser tabs—then update `docs/PROJECT_TRACKER.md` to approve `07.4` and mark `07.5` as `Completed`.

### 4. EXISTING ARCHITECTURE
- `RAMESH-SWEET-SHOP/frontend/src/context/CartContext.jsx` manages `items`, `deliveryMethod`, `discountRule`, `pricingOptions`, `pricing`, and all cart mutation actions.
- `RAMESH-SWEET-SHOP/frontend/src/hooks/useCart.js` exposes `useCart()`.
- `RAMESH-SWEET-SHOP/frontend/src/utils/cartPricing.js` provides pure pricing calculation helpers.

### 5. FILES TO INSPECT
- `RAMESH-SWEET-SHOP/frontend/src/context/CartContext.jsx`
- `RAMESH-SWEET-SHOP/frontend/src/hooks/useCart.js`
- `RAMESH-SWEET-SHOP/docs/PROJECT_TRACKER.md`

### 6. FILES TO CREATE OR MODIFY
1. **Create File:** `RAMESH-SWEET-SHOP/frontend/src/utils/cartStorage.js`
   - Define versioned storage key constant: `CART_STORAGE_KEY = 'ramesh_sweet_shop_cart_v1'` and `CART_STORAGE_VERSION = 1`.
   - Export pure, SSR-safe (`typeof window !== 'undefined'`) persistence helpers:
     - `isValidStoredCartItem(raw)` — validates each stored item has a valid string `slug`/`productId`, `weightLabel`, `name`, non-negative finite `unitPrice`, and positive integer `quantity` (clamping `quantity` cleanly to `1..maxStock`).
     - `loadCartFromStorage(storage = getSafeStorage())` — parses JSON inside `try/catch`, checks version & shape, filters out malformed items, defaults `deliveryMethod` safely to `'home_delivery'` or `'store_pickup'`, and returns `{ items: [], deliveryMethod: 'home_delivery', wasRecovered: false }` on any error/corruption without throwing.
     - `saveCartToStorage(state, storage = getSafeStorage())` — writes `{ version: CART_STORAGE_VERSION, items, deliveryMethod, updatedAt: new Date().toISOString() }` safely inside `try/catch` (handles quota exceeded / disabled storage silently).
     - `clearCartStorage(storage = getSafeStorage())` — removes `CART_STORAGE_KEY` safely.
   - Note: Intentionally do **NOT** persist unverified `discountRule` coupons or server-side `pricingOptions` blindly in `localStorage` to prevent stale/tampered discount values across sessions.
2. **Modify File:** `RAMESH-SWEET-SHOP/frontend/src/context/CartContext.jsx`
   - Initialize `items` and `deliveryMethod` from `loadCartFromStorage()` using lazy `useState(() => ...)` initializers so hydration is clean and fast (with safe fallback when optional `initialItems` prop is passed in tests/SSR).
   - Sync changes to `items` and `deliveryMethod` to `localStorage` via `useEffect` calling `saveCartToStorage(...)` (and `clearCartStorage()` inside `clearCart()`).
   - Add a `window.addEventListener('storage', ...)` listener so adding/removing/clearing items in one browser tab automatically updates other open tabs.
3. **Modify File:** `RAMESH-SWEET-SHOP/docs/PROJECT_TRACKER.md`
   - Approve `07.4`, mark `07.5` as `Completed`, update Phase `07` progress to `5 / 6` (`83%`), and append a session log entry.

### 7. DESIGN & DOCUMENTATION REQUIREMENTS
- Maintain strict **5-Colour Organic Matcha Heritage Palette** across any UI touched.
- Zero breaking changes to `CartItemCard`, `CartSummaryBox`, `CartPage`, or `useCart()`.

### 8. FUNCTIONAL REQUIREMENTS
- Adding sweets to cart, refreshing the page, and reopening `/cart` must preserve all items, weights, quantities, and the selected `deliveryMethod`.
- Malformed JSON, wrong schema version, or tampered negative quantities in `localStorage` must fail safely and never crash the React tree.
- Do NOT implement full pre-checkout cart validation & catalog drift warnings (`07.6`) yet—that is the final step of Phase 07.

### 9. TECHNICAL CONSTRAINTS
- **Strict JavaScript Only:** Zero `.ts`, `.tsx`, or `tsconfig.json` files anywhere in the repository.
- Do not install any new npm packages.

### 10. THINGS THAT MUST NOT BE CHANGED
- Do not modify `backend/` files.
- Do not modify `docs/PROJECT_REQUIREMENTS.md` or `docs/TECHNICAL_ARCHITECTURE.md`.

### 11. TESTING REQUIREMENTS
- Run a focused unit & SSR test script verifying `loadCartFromStorage`, `saveCartToStorage`, `clearCartStorage`, corrupted JSON recovery, malformed item filtering, quantity clamping, and SSR safety when `window` is undefined.
- Run `npm --prefix frontend run build` and verify exit code `0` with zero missing imports, warnings, or JSX errors.
- Confirm `TS_FILES_COUNT=0`.

### 12. ACCEPTANCE CRITERIA
- `cartStorage.js` provides versioned, SSR-safe, corruption-proof `localStorage` persistence.
- `CartContext.jsx` hydrates from `localStorage`, saves updates automatically, clears storage on `clearCart()`, and syncs across browser tabs.
- `npm --prefix frontend run build` succeeds with exit code `0`.
- `docs/PROJECT_TRACKER.md` reflects `07.5` as `Completed`.

### 13. FINAL IMPLEMENTATION REPORT
After completing this sub-phase, provide a structured report covering:
1. What was implemented
2. Which files were created
3. Which files were modified
4. Which dependencies were installed (should be None)
5. What was tested
6. Whether the task passed
7. Any known issues
8. What should be done next# Ramesh Sweet Shop — Online Sweet Store

**Location:** Near Chunar Tehsil / Kachari, Chunar, Mirzapur, Uttar Pradesh  
**Tagline:** *"Har Khushi Mein Mithaas."* *(Alternative tagline pending owner confirmation: "Har Mithaas Mein Apnapan.")*  
**Business Model:** Physical Sweet Shop + Online Store + Home Delivery + Store Pickup  

---

## Tech Stack Summary

This project is built on the **MERN Stack** using **JavaScript exclusively (zero TypeScript)**:

- **Frontend (`frontend/`):** React.js, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Framer Motion
- **Backend (`backend/`):** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, CORS, `dotenv`
- **Database & Services:** MongoDB Atlas, Cloudinary (Media CDN), Razorpay (Online Payments alongside COD), Google Maps

---

## Directory Overview

```text
RAMESH-SWEET-SHOP/
├── frontend/     # React + Vite SPA storefront & admin portal (JavaScript .jsx/.js)
├── backend/      # Node.js + Express REST API & MongoDB/Mongoose models (JavaScript .js)
├── docs/         # Project requirements, technical architecture & execution tracker
├── .gitignore    # Excludes node_modules, .env files, build outputs & temporary uploads
└── README.md     # Root repository overview and engineering rules
```

---

## Project Documentation

- [Project Requirements](./docs/PROJECT_REQUIREMENTS.md) — Business scope, Modern Indian Heritage design system, 13 customer + 9 admin routes, 19 MVP features, sweet-shop business logic, and 18 pending owner confirmations.
- [Technical Architecture](./docs/TECHNICAL_ARCHITECTURE.md) — System topology, `frontend/` and `backend/` layouts, 8 MongoDB schemas, `/api/v1` API contract, RBAC security, and external integrations.
- [Project Tracker](./docs/PROJECT_TRACKER.md) — Master 20-phase (`00.1`–`19.9`) execution tracker, approval gates, and pre-launch owner decision checklist.

---

## Engineering & Repository Rules

1. **JavaScript Only:** All frontend and backend source files must be written in standard JavaScript (`.js` / `.jsx`). Do not introduce TypeScript (`tsconfig.json`, `.ts`, `.tsx`).
2. **Never Commit Secrets:** Never create or commit `.env` files containing credentials (`MONGODB_URI`, `JWT_SECRET`, `RAZORPAY_KEY_SECRET`, `CLOUDINARY_API_SECRET`). Use `.env.example` templates for configuration documentation.
3. **Strict Phase-by-Phase Execution:** Work sequentially according to [docs/PROJECT_TRACKER.md](./docs/PROJECT_TRACKER.md), verifying each sub-phase before advancing.
4. **No Unconfirmed Business Data in Production:** All 18 owner-confirmed business decisions must be verified with the shop owner before Phase 18 sign-off and production launch.
