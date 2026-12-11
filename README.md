# SwiftMed – Smart Healthcare and Medical Emergency

SwiftMed is a web-based smart healthcare and medical emergency platform connecting patients, doctors, hospital department administrators, and super administrators.

## Project Structure

```text
SwiftMed/
├── prd.md                  # Complete Product Requirements Document
├── Design Preferences/     # Exported Google Stitch UI/UX designs & design system
├── frontend/               # React.js + Vite + Tailwind CSS application
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
├── backend/                # Node.js + Express.js + Mongoose REST API
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       └── server.js
└── README.md
```

## Prerequisites

- **Node.js** (v18 LTS or higher) and **npm**
- **MongoDB** (local instance or MongoDB Atlas connection string)
- **Git** (optional, for version control)

## Environment Setup

1. **Backend environment variables:**
   ```bash
   cd backend
   cp .env.example .env
   ```
   Update `backend/.env` with your `MONGO_URI`, `JWT_SECRET`, Razorpay keys, and external service credentials.

2. **Frontend environment variables:**
   ```bash
   cd frontend
   cp .env.example .env
   ```
   Verify `VITE_API_BASE_URL` matches your backend URL (default: `http://localhost:5000/api/v1`).

> **Security Note:** Never commit `.env` files or real credentials. `.gitignore` is configured to exclude all `.env` files and `node_modules/`.

## Running the Application

### 1. Start the Backend Server

```bash
cd backend
npm install
npm run dev
```

- Server runs at `http://localhost:5000`
- Health-check endpoint: `GET http://localhost:5000/api/v1/health`

### 2. Start the Frontend Development Server

```bash
cd frontend
npm install
npm run dev
```

- Frontend runs at `http://localhost:5173`
- Vite proxies `/api/*` requests to `http://localhost:5000` during development.

### 3. Production Build (Frontend)

```bash
cd frontend
npm run build
```
