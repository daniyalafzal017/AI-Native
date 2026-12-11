# Ajaia Docs

A clean, modern, full-stack collaborative document editor inspired by Google Docs, organized as a **Feature-Driven Architecture (FDA)** monorepo with independent `frontend/` (Next.js App Router + SuperDoc) and `backend/` (Express + Prisma + Neon Postgres & Neon Object Storage) packages.

## Monorepo Structure

```text
ajaia-docs/
├── frontend/          # Next.js (App Router) + TypeScript + Tailwind + SuperDoc (independent node_modules)
├── backend/           # Express (TypeScript) + Prisma + Neon Postgres & Object Storage (independent node_modules)
├── package.json       # Root orchestrator scripts (install:all, dev, build, test, db:push, db:seed)
├── README.md
└── ARCHITECTURE.md
```

Each package (`frontend/` and `backend/`) manages its own dependencies and `node_modules/` so they can be deployed independently (e.g., Vercel for `frontend/` and Railway for `backend/`).

## Key Features

- **SuperDoc Rich-Text & `.docx` Editor**: Create, rename inline, edit, save, and reopen documents with full formatting (bold, italic, underline, headings, lists, and native `.docx` layout editing).
- **File Import via Neon Object Storage**: Upload `.docx`, `.txt`, and `.md` files (max 2MB) to a private Neon Object Storage bucket (`uploads`), edit natively in SuperDoc with versioned `.docx` round-trip saving, and download originals via presigned URLs (`"Original File ↗"`).
- **Role-Based Sharing & Access Control**: Separate **My Documents** and **Shared with Me** tabs with owner-controlled **Editor**, **Commenter**, and **Viewer** permissions enforced across UI and API.
- **Collaboration & Export**:
  - Live active-viewer presence indicators (`PresenceBar`)
  - Comments drawer (create, resolve/reopen, delete) and SuperDoc **Suggesting** mode
  - Automatic document version snapshots with preview and one-click restore
  - Export to **Word (`.docx`)**, **Markdown (`.md`)**, and **Print / PDF (`.pdf`)**

## Setup Instructions

1. **Install all dependencies (root, backend, and frontend):**
   ```bash
   npm run install:all
   ```

2. **Provision Neon Postgres & Object Storage:**
   ```bash
   neon init -y --org-id <org-id> --project-id <project-id> --branch production --services postgres,object-storage
   neon deploy
   ```
   Configure environment variables (never commit `.env` files):
   - **`backend/.env`** (and root **`.env`**): `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, plus optional `PORT` (defaults to `4000`) and `CORS_ORIGIN` (defaults to `*`).
   - **`frontend/.env.local`**: `NEXT_PUBLIC_API_URL` — set to `http://localhost:4000/api` for local backend development, or `https://ai-native-production-59dfda85.up.railway.app/api` for the live Railway backend.

3. **Push Prisma schema and seed initial data:**
   ```bash
   npm run db:push
   npm run db:seed
   ```

4. **Run both apps in development:**
   ```bash
   npm run dev
   ```
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API: [http://localhost:4000/api](http://localhost:4000/api)

5. **Run tests & production build:**
   ```bash
   npm test
   npm run build
   ```
   - `npm test` runs 5 Vitest integration/unit suites (6 tests) covering auth, document persistence, file import validation, role-based sharing, comments, version history, and presence.
   - `npm run build` compiles backend TypeScript (`dist/`) and builds the Next.js production bundle (`.next/`).

## Deployments

- **Live Backend API (Railway):** [https://ai-native-production-59dfda85.up.railway.app/](https://ai-native-production-59dfda85.up.railway.app/)
- **Live Frontend App (Vercel):** Deploy `frontend/` with `NEXT_PUBLIC_API_URL=https://ai-native-production-59dfda85.up.railway.app/api` *(add your deployed Vercel URL here once published)*.

## Authentication & Seeded Users

The main entry page (`/`) provides a **Login & Sign Up** screen where reviewers can register new accounts or sign in with seeded credentials, and the navbar inside `/dashboard` and `/docs/[id]` includes a one-click **Active User Switcher** (`x-user-id` header) for fast multi-user testing:

| Name | Email | Password | Notes |
| --- | --- | --- | --- |
| **Alice Chen** | `alice@ajaia.test` | `password123` | Default active user; owns *Q4 Product Roadmap & Launch Plan* (shared with Bob) |
| **Bob Miller** | `bob@ajaia.test` | `password123` | Owns *Engineering Architecture Notes* |
| **Sara Khan** | `sara@ajaia.test` | `password123` | Collaborator account for testing sharing & role permissions |

## Supported File Types for Import

- **Supported formats:** `.docx`, `.txt`, `.md` (max **2MB**)
- Unsupported extensions (such as `.doc`, `.pdf`, or `.exe`) and files larger than 2MB are rejected with `400 Bad Request` and clear validation errors in the UI.
- Uploaded files are stored in the private **Neon Object Storage** `uploads` bucket, opened directly in the **SuperDoc** document viewer & editor (with `.docx` round-trip saving and export), and linked to a presigned `"Original File ↗"` button in the editor header.
