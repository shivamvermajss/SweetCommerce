# Ramesh Sweet Shop — QA & Testing Checklist

**Status:** Living Template (Created in Sub-phase `01.4`; will be expanded and executed across Phases `14`–`17`)  
**Requirements Reference:** [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md)  

---

## 1. Testing Scope Overview

- **Backend Unit & Integration Verification:** Pricing, weight-variant stock atomicity, coupon caps, delivery zone validation, Razorpay HMAC SHA-256 signature verification, and 7-state order lifecycle transitions.
- **Frontend Component & Flow Verification:** Variant selection, persistent cart synchronization with `/api/v1/cart/validate`, Home Delivery vs. Store Pickup checkout, COD/Razorpay payments, order tracking, and Admin CRUD.
- **Responsive, Accessibility & Cross-Browser Checks:** Mobile-first storefront audit (`320px`–`480px`), Modern Indian Heritage theme adherence, contrast ratios, and JavaScript-only build verification.

---

## 2. Execution Checklist (To Be Populated in Phases 14–17)

| Category | Verification Case | Target Phase | Status | Notes |
| :--- | :--- | :---: | :--- | :--- |
| **Environment** | Frontend `npm run build` & Vite dev serve check | `01.2` | `Passed` | Verified clean CSS & bundle output |
| **Environment** | Backend `GET /api/v1/health` (`200 OK`) | `01.3` | `Passed` | Verified JSON response & 404 fallback |
| **Business Logic** | Weight-variant atomic stock & concurrent checkout | `14.1` | `Pending` | Deferred to Phase 14 |
| **Payments** | Razorpay test mode + signature tampering defense | `14.4` / `17.3` | `Pending` | Deferred to Phases 14 & 17 |
| **E2E Flows** | Customer Delivery (COD), Store Pickup (Razorpay) & Admin CRUD | `17.5`–`17.7` | `Pending` | Deferred to Phase 17 |
