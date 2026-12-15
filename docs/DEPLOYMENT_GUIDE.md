# Ramesh Sweet Shop — Production Deployment Guide

**Status:** Living Template (Created in Sub-phase `01.4`; will be finalized with verified production runbooks in Phase `19`)  
**Architecture Reference:** [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md)  

---

## 1. Target Production Stack

- **Database:** MongoDB Atlas (production cluster, IP/network allowlist, automated backups)
- **Media CDN:** Cloudinary (dedicated production folders for products & categories)
- **Payments:** Razorpay Live Mode (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`)
- **Backend API:** Render Web Service (`backend/`, Node.js Express `/api/v1`)
- **Frontend SPA:** Vercel (`frontend/`, Vite React build `dist/` with SPA rewrites)

---

## 2. Pre-Deployment Checklist (To Be Executed in Phases 18–19)

1. Confirm all **18 Owner Confirmation items** in [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md) and [PROJECT_TRACKER.md](./PROJECT_TRACKER.md) are finalized (no placeholder prices, photos, or contacts remaining).
2. Provision production environment variables in Render (`backend/.env.example` keys) and Vercel (`frontend/.env.example` keys) — never commit `.env` files.
3. Run `seedAdmin.js` against production database and rotate initial credentials for the shop owner.
4. Configure production `CORS_ORIGIN` / `CLIENT_URL` on Render and verify `/api/v1/health`, checkout, tracking, and admin workflows end-to-end.
