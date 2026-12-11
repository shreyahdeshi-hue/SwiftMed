# SwiftMed – Deployment Guide

This guide covers environment configuration, database setup, security hardening, and production deployment for **SwiftMed – Smart Healthcare and Medical Emergency**.

---

## 1. Prerequisites

- **Node.js**: v20+ LTS (verified on `v26.14.0` ARM64 / Windows)
- **npm**: v10+ (verified on `11.21.3`; on Windows PowerShell with restricted execution policy, use `npm.cmd`)
- **MongoDB**: MongoDB Atlas cluster (recommended) or MongoDB 6+ replica set (required for multi-document transactions on appointments, rooms, and payments)
- **Razorpay Account**: Test or Live Key ID, Key Secret, and Webhook Secret (optional for local simulation/testing)

---

## 2. Environment Configuration

### Backend (`backend/.env`)

Create `backend/.env` from `backend/.env.example`. **Never commit `.env` to version control.**

| Variable | Description | Required |
|---|---|---|
| `PORT` | Backend server port (default `5000`) | Yes |
| `NODE_ENV` | `development` or `production` | Yes |
| `CLIENT_URL` | Frontend origin allowed by CORS (e.g., `https://swiftmed.example.com`) | Yes |
| `MONGO_URI` | MongoDB Atlas / Replica Set connection string (`swiftmed` database) | Yes |
| `JWT_SECRET` | Strong random secret for signing JWTs | Yes |
| `JWT_EXPIRES_IN` | Token lifetime (e.g., `24h`) | Yes |
| `RAZORPAY_KEY_ID` | Razorpay public key ID | For live/test Razorpay |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key (server-side only) | For live/test Razorpay |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook HMAC secret | For webhooks |
| `GOOGLE_MAPS_API_KEY` | Maps API key (optional) | Optional |
| `AI_CHATBOT_API_KEY` | External AI API key (optional; built-in bilingual EN/KN engine works offline) | Optional |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS` | SMTP settings for email notifications | Optional |
| `SMS_API_KEY` | SMS provider API key | Optional |
| `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PHONE`, `SUPER_ADMIN_PASSWORD` | Initial Super Admin provisioning credentials | For seeding |
| `DEMO_SEED_PASSWORD` | Password used for demo seed accounts | For demo seeding |

### Frontend (`frontend/.env`)

Create `frontend/.env` from `frontend/.env.example`:

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend REST API base URL (e.g., `https://api.swiftmed.example.com/api/v1`) |
| `VITE_RAZORPAY_KEY_ID` | Public Razorpay Key ID (never store `RAZORPAY_KEY_SECRET` in frontend) |
| `VITE_GOOGLE_MAPS_API_KEY` | Public Maps key (optional) |

---

## 3. Database Setup & Seeding

1. Ensure your MongoDB Atlas cluster IP access list allows your backend server IP.
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Provision the initial Super Admin and demonstration data (idempotent — safe to re-run without duplicating records):
   ```bash
   npm run seed
   ```

---

## 4. Production Build & Start

### Frontend Static Build

```bash
cd frontend
npm install
npm run build
```

The production bundle is generated in `frontend/dist/`. Serve `frontend/dist/` via Nginx, Vercel, Netlify, or Cloudflare Pages with SPA fallback routing (`try_files $uri /index.html;`) so client-side routes like `/portals`, `/patient/dashboard`, `/doctor/dashboard`, `/dept-admin/dashboard`, and `/super-admin/dashboard` resolve cleanly.

### Backend Server

```bash
cd backend
NODE_ENV=production npm start
```

Verify the server is healthy:
```bash
curl http://localhost:5000/api/v1/health
```

---

## 5. Security Checklist for Production

- **TLS / HTTPS**: Terminate HTTPS in front of both frontend and backend (mandatory for geolocation GPS access and Razorpay Checkout).
- **CORS**: Set `CLIENT_URL` strictly to your deployed frontend domain.
- **Helmet & Rate Limiting**: `helmet` security headers and `express-rate-limit` on `/api/v1/auth` are enabled by default.
- **Private Medical Records**: Uploaded medical records are stored in `backend/private_uploads/` (gitignored) and served only through authenticated, role-verified endpoints — never exposed as public static files.
- **Razorpay Webhooks**: Configure your Razorpay webhook URL to `POST /api/v1/payments/webhook` with `RAZORPAY_WEBHOOK_SECRET` set; signatures are verified against the raw request body using HMAC-SHA256.
- **Secrets Management**: Rotate `JWT_SECRET`, `SUPER_ADMIN_PASSWORD`, and Razorpay keys before going live.
