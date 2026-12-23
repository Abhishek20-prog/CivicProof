# CivicProof Project Instructions (`CLAUDE.md`)

CivicProof is an open civic accountability and complaint-resolution platform designed to improve transparency, reliability, and public participation in civic infrastructure maintenance.

---

## 1. Project Overview & Architecture

CivicProof follows a **modular monolith** architecture with feature-based organization on both backend and frontend:
- **Backend (`/server`):** Node.js, Express.js, TypeScript, MongoDB / Mongoose. Each feature module (`auth`, `users`, `departments`, `complaints`, `authority`, `assignments`, `work-orders`, `evidence`) owns its routes, controllers, services, models, and validation schemas.
- **Frontend (`/client`):** React, TypeScript, Vite, Tailwind CSS, TanStack Query, Zustand, React Router, i18next (`src/features/`).

---

## 2. Technology Stack

### Frontend
- **Framework & Tooling:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS, PostCSS, Autoprefixer, Lucide React icons
- **State & Data:** Zustand, TanStack Query (@tanstack/react-query), React Router DOM
- **Localization:** i18next, react-i18next
- **Auth:** Firebase Authentication (`firebase`)
- **Testing:** Vitest, jsdom

### Backend
- **Runtime & Framework:** Node.js (>=18), Express.js, TypeScript, `tsx`
- **Database & Validation:** MongoDB, Mongoose (8.x), Zod
- **Infrastructure & Services:** Firebase Admin SDK, Cloudinary, Express Rate Limit, Helmet, CORS
- **Testing:** Vitest, Supertest, mongodb-memory-server

---

## 3. Development Commands & Workflow

### Root Workspace Scripts
- `npm run dev` — Run client and server concurrently
- `npm run build` — Build client and server
- `npm run test` — Run all test suites
- `npm run lint` — Lint client and server

### Client Scripts (`prefix: client`)
- `npm run dev` — Start Vite dev server
- `npm run build` — Typecheck (`tsc -b`) and build (`vite build`)
- `npm run test` — Run Vitest unit tests (`vitest run`)
- `npm run lint` — Run ESLint

### Server Scripts (`prefix: server`)
- `npm run dev` — Start development server with `tsx watch`
- `npm run build` — Compile TypeScript (`tsc -p tsconfig.json`)
- `npm start` — Run production build (`node dist/server.js`)
- `npm run test` — Run Vitest tests (`vitest run`)

---

## 4. Coding & Architectural Rules

1. **Modular Monolith Integrity:** Keep feature modules self-contained. Do not create global shared controllers, routes, or models folders.
2. **Strict TypeScript & Zod:** Avoid `any`, `ts-ignore`, or unsafe assertions. Validate all untrusted input with Zod schemas.
3. **Backend Separation:** Routes define endpoints, middleware handles auth/security, controllers handle HTTP I/O, services contain business logic, and models handle Mongoose schemas.
4. **Authentication & Roles:** Verify Firebase ID tokens via Firebase Admin SDK (`verifyToken`). Enforce role-based access control (`requireRole(...)`) on the backend. Never trust client-supplied roles.
5. **Visual Design System:** Adhere to the established CivicProof theme tokens (Sage/Olive palette `#F5F5EB`/`#171D19`, Manrope/Noto Sans typography, responsive layouts, light/dark theme support).
6. **Error Handling & Logging:** Provide clear error messages, correct HTTP status codes, and avoid silently swallowing errors.

---

## 5. Testing & Verification

- Run relevant unit/integration tests using Vitest (`npm test` in client or server).
- Verify TypeScript compilation and linting before marking tasks complete.
- Check both desktop/mobile viewports and light/dark modes for frontend changes.
