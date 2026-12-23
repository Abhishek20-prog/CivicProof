---
name: implementation-plan
description: Staged implementation plan for CivicProof per Part 19 of the spec
metadata:
  type: project
---

The CivicProof repository at C:\Users\Asus\Downloads\civicproof is being built incrementally per Part 19.

COMPLETED:
- Stage 1 (Repository setup): root package.json/.gitignore/README.md; client/ package.json+tsconfig+vite+tailwind+env+placeholder source files; server/ package.json+tsconfig+env+config (environment, database, firebase, cloudinary, redis stubs)+global middleware+shared dirs+app.ts+server.ts. Type-checks cleanly.
- Stage 2 (Authentication foundation): auth/ module (types, validation, service, controller, routes, verify-token middleware with requireRole/optionalAuth), users/ module (types, mongoose model with unique firebaseUid index, service, controller, public profile route). Both modules follow feature-based structure. moduleRouters index wires /auth and /users under /api. app.ts mounts moduleRouters. Server type-checks cleanly (tsc --noEmit passes). Vitest + Supertest installed; placeholder test passes.

Dependency versions installed: express, mongoose, firebase-admin, cors, helmet, express-rate-limit, zod, dotenv; dev: @types/express, @types/node, typescript, tsx, vitest, supertest, ts-node.

IN PROGRESS / NEXT:
- Stage 4 (Departments module): departments, categories, config. Not blocked.
- Stage 5 (Complaints module): BLOCKED by unresolved Part 16 decisions — final complaint categories, duplicate detection rules.

Unresolved Part 16 decisions to ask the owner about before the relevant stage:
- Final complaint categories
- Pilot locality and initial complaint type
- Exact duplicate detection rules
- Detailed abuse detection
- Resolution Integrity Engine scoring and thresholds
- Survey eligibility criteria and minimum participation thresholds
- Department-wise authority hierarchy
- SLA configuration by category and severity
- CivicCred point values and badge thresholds
- Notification channels and delivery policies

Do not invent values for these pending decisions; stop and ask for clarification instead.