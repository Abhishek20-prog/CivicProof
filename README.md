# CivicProof

CivicProof is a civic accountability and complaint-resolution platform designed to improve transparency, reliability and public participation in civic infrastructure maintenance.

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Motion, Lucide React, React Router, Zustand, TanStack Query, i18next
- **Backend:** Node.js, Express.js, TypeScript, REST API
- **Database:** MongoDB, Mongoose
- **Authentication:** Firebase Authentication, Firebase Admin SDK
- **Media Storage:** Cloudinary
- **Background Processing:** Redis, BullMQ
- **Maps:** Leaflet, OpenStreetMap, MongoDB 2dsphere indexes

## Repository Structure

```
CivicProof/
├── client/          # Frontend (React + Vite + TypeScript)
├── server/          # Backend (Express + TypeScript + MongoDB)
├── docs/            # Documentation
├── package.json     # Root scripts and dev tooling
└── .gitignore
```

## Development

### Prerequisites

- Node.js >= 18
- MongoDB
- Redis
- Firebase project
- Cloudinary account

### Installation

```bash
# Install all dependencies (root, client, server)
npm run install:all
```

### Environment Setup

```bash
# Client
cp client/.env.example client/.env

# Server
cp server/.env.example server/.env
```

Fill in the required values in both `.env` files.

### Running in Development

```bash
# Run both client and server concurrently
npm run dev

# Or run separately
npm run dev:client   # Frontend on Vite dev server
npm run dev:server   # Backend on Express
```

### Testing

```bash
# Run all tests
npm test

# Frontend only
npm run test:client

# Backend only
npm run test:server
```

## Architecture

CivicProof follows a **modular monolith** with **feature-based architecture** on both frontend and backend. Every feature owns its routes, controllers, services, models, and validation. See the project specification for full details.

## License

MIT
