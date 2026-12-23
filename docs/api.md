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

---

# CivicProof API Reference

Base URL: `http://localhost:4000/api`

## Authentication & Headers

Protected endpoints require a Firebase ID token in the `Authorization` header:
```http
Authorization: Bearer <firebase_id_token>
```

---

## 1. Authentication (`/api/auth`)

### Register User
- **POST** `/auth/register`
- **Description:** Verifies the Firebase ID token and creates a new `CITIZEN` user in MongoDB.
- **Body:**
  ```json
  {
    "idToken": "<firebase_id_token>"
  }
  ```

### Login User
- **POST** `/auth/login`
- **Description:** Verifies the Firebase ID token and returns the active user profile.
- **Body:**
  ```json
  {
    "idToken": "<firebase_id_token>"
  }
  ```

### Get Current User
- **GET** `/auth/me`
- **Auth:** Required (`Authorization: Bearer <firebase_id_token>`)
- **Description:** Returns the authenticated user's profile.

---

## 2. Users (`/api/users`)

### Get Public Profile
- **GET** `/users/:id`
- **Description:** Retrieves public user profile details.
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "id": "60d0fe4f5311236168a109ca",
      "role": "CITIZEN",
      "accountStatus": "ACTIVE",
      "profile": {
        "displayName": "John Doe",
        "photoURL": null
      },
      "createdAt": "2026-12-22T00:00:00.000Z"
    }
  }
  ```

---

## 3. Departments (`/api/departments`)

### List Departments
- **GET** `/departments`
- **Query Params:** `isActive`, `category`, `search`, `page`, `limit`

### List Categories
- **GET** `/departments/categories`
- **Response:** `{ "success": true, "data": [...] }`

### Get Category by ID
- **GET** `/departments/categories/:id`

### Get Department by ID
- **GET** `/departments/:id`

### Create / Update / Delete Department (Admin)
- **POST** `/departments`
- **PUT** `/departments/:id`
- **DELETE** `/departments/:id`
- **Auth:** Required (`AUTHORITY` or `HIGHER_AUTHORITY`)

### Create / Update / Delete Category (Admin)
- **POST** `/departments/categories`
- **PUT** `/departments/categories/:id`
- **DELETE** `/departments/categories/:id`
- **Auth:** Required (`AUTHORITY` or `HIGHER_AUTHORITY`)

---

## 4. Complaints (`/api/complaints`)

### List Complaints
- **GET** `/complaints`
- **Query Params:** `status`, `severity`, `department`, `category`, `citizenId`, `search`, `page`, `limit`

### Get Complaint by ID
- **GET** `/complaints/:id`

### Submit Complaint (Citizen)
- **POST** `/complaints`
- **Auth:** Required (`Authorization: Bearer <firebase_id_token>`)
- **Body:**
  ```json
  {
    "department": "department_id_here",
    "category": "category_id_here",
    "description": "Streetlight broken on Main Street for 3 days.",
    "severity": "HIGH",
    "location": {
      "type": "Point",
      "coordinates": [77.2090, 28.6139],
      "address": "123 Main St"
    },
    "evidenceUrls": ["https://example.com/photo.jpg"]
  }
  ```

### Update Complaint (Admin)
- **PUT** `/complaints/:id`
- **Auth:** Required (`AUTHORITY` or `HIGHER_AUTHORITY`)
- **Body:**
  ```json
  {
    "status": "IN_PROGRESS",
    "resolutionNotes": "Assigned field technician for repair."
  }
  ```

### Delete Complaint (Admin)
- **DELETE** `/complaints/:id`
- **Auth:** Required (`AUTHORITY` or `HIGHER_AUTHORITY`)

### Mark as Duplicate (Admin)
- **POST** `/complaints/:id/duplicate`
- **Auth:** Required (`AUTHORITY` or `HIGHER_AUTHORITY`)
- **Body:**
  ```json
  {
    "originalComplaintId": "original_complaint_id_here"
  }
  ```

---

## 5. Authority (`/api/authority`)

### List Authorities
- **GET** `/authority`
- **Query Params:** `isActive`, `department`, `userId`, `page`, `limit`

### Get Authority by ID
- **GET** `/authority/:id`

### Create / Update / Delete Authority (Higher Authority)
- **POST** `/authority`
- **PUT** `/authority/:id`
- **DELETE** `/authority/:id`
- **Auth:** Required (`HIGHER_AUTHORITY`)

---

## 6. Assignments (`/api/assignments`)

### List Assignments
- **GET** `/assignments`
- **Query Params:** `status`, `assignedTo`, `assignedBy`, `complaintId`, `departmentId`, `page`, `limit`

### Get Assignment by ID
- **GET** `/assignments/:id`

### Create / Update / Delete Assignment (Higher Authority)
- **POST** `/assignments`
- **PUT** `/assignments/:id`
- **DELETE** `/assignments/:id`
- **Auth:** Required (`HIGHER_AUTHORITY`)

---

## 7. Work Orders (`/api/work-orders`)

### List Work Orders
- **GET** `/work-orders`
- **Query Params:** `search`, `page`, `limit`

### Get Work Order by ID
- **GET** `/work-orders/:id`

### Create Work Order (Higher Authority)
- **POST** `/work-orders`
- **Auth:** Required (`HIGHER_AUTHORITY`)
- **Body:**
  ```json
  {
    "complaintId": "complaint_id_here",
    "assignmentId": "assignment_id_here",
    "assignedTo": "user_id_here",
    "departmentId": "department_id_here",
    "title": "Fix broken streetlight",
    "description": "Replace the burnt-out bulb on Main St.",
    "status": "PENDING",
    "deadline": "2026-12-30T17:00:00.000Z",
    "notes": "Priority repair requested by citizen."
  }
  ```

### Update Work Order (Higher Authority)
- **PUT** `/work-orders/:id`
- **Auth:** Required (`HIGHER_AUTHORITY`)
- **Body:** All fields optional (same schema as create).

### Delete Work Order (Higher Authority)
- **DELETE** `/work-orders/:id`
- **Auth:** Required (`HIGHER_AUTHORITY`)

---

## 8. Evidence (`/api/evidence`)

### List Evidence
- **GET** `/evidence`
- **Query Params:** `complaintId`, `uploadedBy`, `privacyScreeningStatus`, `page`, `limit`

### Get Evidence by ID
- **GET** `/evidence/:id`

### Get Evidence by Complaint
- **GET** `/evidence/complaint/:complaintId`

### Upload Evidence (Authenticated)
- **POST** `/evidence`
- **Auth:** Required (`Authorization: Bearer <firebase_id_token>`)
- **Body:**
  ```json
  {
    "complaintId": "complaint_id_here",
    "originalName": "broken-streetlight.jpg",
    "fileSize": 245760,
    "mimeType": "image/jpeg",
    "cloudinaryPublicId": "civicproof/evidence/abc123",
    "secureUrl": "https://res.cloudinary.com/.../broken-streetlight.jpg",
    "width": 1920,
    "height": 1080
  }
  ```

### Run Privacy Screening (Authority / Higher Authority)
- **PUT** `/evidence/:id/privacy-screening`
- **Auth:** Required (`AUTHORITY` or `HIGHER_AUTHORITY`)
- **Body:**
  ```json
  {
    "status": "CLEAN",
    "notes": "No sensitive personal data detected."
  }
  ```
- **Status values:** `PENDING`, `CLEAN`, `FLAGGED`, `BLOCKED`

### Delete Evidence (Authenticated)
- **DELETE** `/evidence/:id`
- **Auth:** Required (`Authorization: Bearer <firebase_id_token>`)

---

## Role Summary

| Role | Capabilities |
|------|-------------|
| `CITIZEN` | Submit complaints, upload evidence |
| `FIELD_WORKER` | View assigned work |
| `SUPERVISOR` | Oversight within department |
| `AUTHORITY` | Dept-scoped management; privacy screening |
| `HIGHER_AUTHORITY` | Cross-department management; create/update/delete work orders, authorities, assignments |
| `PUBLIC_VISITOR` | Public read access |
