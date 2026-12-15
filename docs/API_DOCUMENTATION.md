# Ramesh Sweet Shop — REST API Documentation

**Status:** Living Template (Created in Sub-phase `01.4`; will be populated incrementally as backend endpoints are implemented across Phases `02`–`06`)  
**API Base Prefix:** `/api/v1`  
**Architectural Reference:** [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md)  

---

## 1. Response & Error Envelopes

- **Success Envelope:** `{ success: true, statusCode, message, data, meta? }`
- **Error Envelope:** `{ success: false, statusCode, message, errors? }`

---

## 2. Planned Endpoint Groups (To Be Documented in Phases 02–06)

- **Health & Public Settings:** `GET /api/v1/health` *(implemented in `01.3`)*, `GET /api/v1/settings/public`
- **Authentication & Users:** `/api/v1/auth/*`, `/api/v1/users/*`
- **Categories & Products:** `/api/v1/categories/*`, `/api/v1/products/*`
- **Cart Validation & Coupons:** `/api/v1/cart/validate`, `/api/v1/coupons/*`
- **Delivery & Pickup:** `/api/v1/delivery/*`
- **Orders & Payments (COD + Razorpay):** `/api/v1/orders/*`, `/api/v1/payments/razorpay/*`
- **Reviews:** `/api/v1/reviews/*`
- **Admin Operations (Protected):** `/api/v1/admin/*`

---

## 3. Documented Endpoints Log

| Method & Path | Access | Phase Added | Notes |
| :--- | :--- | :---: | :--- |
| `GET /api/v1/health` | Public | `01.3` | Returns API liveness status, service name, and ISO timestamp |
