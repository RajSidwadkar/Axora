# Axora Frontend

## Overview

Axora is a document management web application for uploading, previewing, organizing, and auditing files. This frontend provides authentication, document browsing with metadata and version tracking, collections and tag management, and an admin dashboard.

## Tech stack

- React 19 and TypeScript
- Vite
- Tailwind CSS v4 and shadcn/ui (Base UI)
- React Router
- TanStack Query
- Zustand
- Axios
- react-hook-form and Zod
- Sonner and Lucide React
- Mock Service Worker (MSW)

## Getting started

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## Environment variables

- `VITE_API_URL` — Base URL used by the Axios client (defaults to `/api`).
- `VITE_USE_MOCK` — Set to `true` to enable the MSW service worker for local mock API responses, or `false` to talk to a real backend.

## Mock mode

MSW intercepts `/api/*` requests in the browser until the backend API is available. When `VITE_USE_MOCK=true`, you can sign in with any email and password `password123` (or register a new account); any email containing `admin` receives the `ADMIN` role, while password `wrong123` returns a 401 error.

## Scripts

- `npm run dev` — Start the Vite development server.
- `npm run build` — Run TypeScript type-checking (`tsc -b`) and build the production bundle.
- `npm run lint` — Run ESLint across the project.
- `npm run preview` — Preview the production build locally.

## Folder structure

```text
src/
├── api/          # Axios client and auth interceptors
├── components/   # Layout, pagination, state views, and shadcn/ui primitives
├── features/     # Feature modules (admin, auth, collections, documents)
├── hooks/        # Shared hooks
├── lib/          # Query client, formatting, download, and class utilities
├── mocks/        # MSW browser worker, seed data, and API handlers
├── pages/        # Route-level page components
├── routes/       # Router configuration and route guards
├── store/        # Zustand stores (auth state)
└── types/        # Shared TypeScript interfaces
```

## Pages

- `LoginPage` (`/login`) — Sign-in form for existing users.
- `RegisterPage` (`/register`) — Account registration form.
- `DocumentsPage` (`/documents`) — Searchable, filterable, paginated document list with upload dialog.
- `DocumentDetailPage` (`/documents/:id`) — Document preview, actions, tags, collections, metadata, and versions.
- `CollectionsPage` (`/collections`) — Tabs for managing document collections and tags.
- `AdminPage` (`/admin`) — Admin-only tabs for managing user roles and viewing audit logs.
- `NotFoundPage` (`*`) — 404 fallback page for unmatched routes.
- `RouteErrorPage` — Error boundary page for unexpected route failures.
