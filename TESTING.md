# SwiftMed – Testing Documentation

This document describes the automated end-to-end (E2E) test suite and verification procedures for **SwiftMed**.

---

## 1. Automated Backend E2E Test Suite

**Location:** `backend/tests/swiftmed.e2e.test.mjs`

### What It Tests

The suite connects to the configured MongoDB database (`MONGO_URI`), spins up the Express server on an ephemeral port (`0`), executes real HTTP requests against the REST API, and cleans up all synthetic test records in a `finally` block:

1. **Health & MongoDB Atlas Connection** (`GET /api/v1/health`): Verifies HTTP 200 and active database connectivity.
2. **Super Admin Provisioning & Platform Management**: Creates a test hospital, department, and department admin, and verifies platform summary stats.
3. **Doctor Registration, Inactive Rejection & Approval**: Confirms newly registered doctors start with `isActive: false` and `isVerified: false`, cannot log in until approved by the Department Admin, and can log in and configure availability once approved.
4. **Appointment Booking, Partial Unique Index, Consultation & Prescription**: Verifies slot booking, duplicate-slot conflict rejection (`409`), cancellation freeing the slot for rebooking, consultation creation, and digital prescription generation.
5. **Private Medical Records & RBAC/DBAC**: Verifies authenticated patient/doctor access to private medical records and `403` rejection for unauthorized roles or cross-department access.
6. **Hospital Room & Atomic Bed Allocation**: Verifies room creation, room allotment request, Department Admin approval, atomic `occupiedBeds`/`availableBeds` updates, and overbooking prevention.
7. **Emergency & Ambulance Lifecycle**: Verifies `(0, 0)` GPS coordinate acceptance, 7-stage emergency status transitions (`Requested` → `Admin Notified` → `Ambulance Assigned` → `On the Way` → `Patient Picked Up` → `Completed`), and India `112` metadata.
8. **AI Healthcare Chatbot (EN/KN & Safety Guardrails)**: Verifies English and Kannada responses, quick-reply intents, and refusal of diagnosis/prescription requests.
9. **Razorpay Payment Verification & Notifications**: Verifies billing calculation, HMAC-SHA256 payment signature verification, idempotent webhook processing, and notification retrieval.

### How to Run

From `backend/`:

```bash
npm test
```

*(On Windows PowerShell if script execution is restricted, use `npm.cmd test`.)*

---

## 2. Frontend Production Build Verification

From `frontend/`:

```bash
npm run build
```

*(On Windows PowerShell, use `npm.cmd run build`.)*

This verifies Vite module bundling, JSX syntax, Tailwind CSS compilation, and asset output in `frontend/dist/`.

---

## 3. Manual / Browser Verification Checklist

- **Public Website (`/`)**: Verify home page, hospital/doctor search, department filters, emergency modal (`112` option), and floating EN/KN chatbot widget.
- **Portal Selection (`/portals`)**: Verify Patient, Doctor, Department Admin, and Super Admin login cards route to their respective login flows and dashboards.
- **Scroll Behavior**: Verify navigating between pages (including selecting a doctor for booking) starts at the top of the page.
- **Role Isolation**: Confirm Patients/Doctors cannot access Admin routes and Department Admins only see/manage doctors, appointments, rooms, and emergencies in their assigned department.
