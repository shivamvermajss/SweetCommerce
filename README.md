# Ramesh Sweet Shop — Online Sweet Store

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
