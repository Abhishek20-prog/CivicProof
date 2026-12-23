# CivicProof Project Documentation

**CivicProof** is an open civic accountability and complaint-resolution platform designed to improve transparency, reliability, and public participation in civic infrastructure maintenance.

## Architecture

CivicProof follows a **modular monolith** with **feature-based architecture** on both backend and frontend:
- **Backend (`/server`):** Node.js, Express.js, TypeScript, MongoDB / Mongoose. Each feature (auth, users, departments, complaints, authority, assignments, work-orders, evidence) owns its routes, controllers, services, models, and validation schemas.
- **Frontend (`/client`):** React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router. Feature-based structure under `src/features/`.

---

## Implemented Modules & Features

### 1. Authentication Module (`/api/auth`)
- **Token Verification:** Firebase Admin SDK verifies ID tokens in Authorization headers.
- **Auto-Sync:** Links Firebase UID to MongoDB user profiles with unique indexes.
- **Roles:** `CITIZEN`, `FIELD_WORKER`, `SUPERVISOR`, `AUTHORITY`, `HIGHER_AUTHORITY`, `PUBLIC_VISITOR`.
- **Middleware:** `verifyToken`, `optionalAuth`, `requireRole(...)`.

### 2. Users Module (`/api/users`)
- **Public Profile API:** Exposes public user profile information (`displayName`, `photoURL`, `role`, `accountStatus`, `createdAt`) while safeguarding private account details.

### 3. Departments Module (`/api/departments`)
- **Departments & Categories:** Department management with uppercase alphanumeric codes and lowercase slug categories.
- **Public Read / Admin Write:** Public read access for listing departments and categories; protected write endpoints for `AUTHORITY` / `HIGHER_AUTHORITY`.

### 4. Complaints Module (`/api/complaints`)
- **Submission:** Citizens can submit complaints with department, category, description (10–2000 chars), severity (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), geolocation (`2dsphere` index), and evidence URLs.
- **Duplicate Detection:** Automatic 30-day window duplicate screening for same citizen + description match.
- **Listing & Filtering:** Public listing supporting filters by status, severity, department, category, citizen ID, search query, and pagination.
- **Admin Management:** Role-gated status updates, resolution notes, and duplicate marking.
- **Frontend Feature Pages:** Complete React UI for browsing, filtering, submitting, and viewing complaint details (`/complaints`, `/complaints/new`, `/complaints/:id`).

### 5. Authority Module (`/api/authority`)
- **Authority Management:** Dept-scoped authorities (`AUTHORITY` scoped to specific departments; `HIGHER_AUTHORITY` manages assignments).
- **Public Read / Protected Write:** Public listing and detail; create/update/delete gated to `HIGHER_AUTHORITY`.

### 6. Assignments Module (`/api/assignments`)
- **Assignments:** Dept-scoped assignments linking supervisors/teams to complaints with status tracking and history.
- **Public Read / Protected Write:** Public listing and detail; create/update/delete gated to `HIGHER_AUTHORITY`.

### 7. Work Orders Module (`/api/work-orders`)
- **Work Orders:** Generate work orders tied to complaints with assignee, department, title, description, status, deadline (ISO 8601 datetime provided by caller — no SLA values invented), and notes.
- **Statuses:** `PENDING`, `ASSIGNED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `OVERDUE`.
- **Public Read / Protected Write:** Public listing and detail; create/update/delete gated to `HIGHER_AUTHORITY`.
- **Frontend Feature Pages:** Complete React UI for browsing, filtering, submitting, and viewing work orders (`/work-orders`, `/work-orders/new`, `/work-orders/:id`).

### 8. Evidence Module (`/api/evidence`)
- **Evidence Upload:** Cloudinary-backed file metadata (complaint ID, original name, file size ≤ 10 MB, MIME type image/video/PDF, Cloudinary public ID + secure URL, optional dimensions). `uploadedBy` recorded from the authenticated user.
- **Privacy Screening:** `PENDING` → `CLEAN` / `FLAGGED` / `BLOCKED` screening with optional notes, gated to `AUTHORITY` / `HIGHER_AUTHORITY`.
- **Filtering:** By complaint ID, uploader, privacy screening status, with pagination.
- **Public Read / Protected Write:** Public listing/detail/by-complaint; upload gated to authenticated users; privacy screening and delete gated to authenticated roles.
- **Frontend Feature Pages:** Complete React UI for listing evidence (search by complaint ID, privacy-status filter, color-coded badges, delete with confirm, pagination) and uploading evidence (`/evidence`, `/evidence/new`, `/evidence/:id`).

---

## Technology Stack Summary

- **Backend:** Express, TypeScript, Mongoose, Zod, Firebase Admin
- **Frontend:** React, Vite, Tailwind CSS, TanStack Query, React Router
- **Testing:** Vitest, Supertest
- **Database:** MongoDB
