# Ajaia Docs

A clean, modern, full-stack collaborative document editor inspired by Google Docs, organized as a **Feature-Driven Architecture (FDA)** monorepo with separate `frontend/` (Next.js App Router + SuperDoc) and `backend/` (Express + Prisma + Neon Postgres & Neon Object Storage) applications.

## Monorepo Structure

```text
ajaia-docs/
├── frontend/          # Next.js (App Router) + TypeScript + Tailwind + TipTap
├── backend/           # Express (TypeScript) + Prisma + Neon Postgres & Object Storage
├── package.json       # Root workspace scripts (dev, build, test, db:push, db:seed)
├── README.md
└── ARCHITECTURE.md
```

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Provision Neon Postgres & Object Storage:**
   ```bash
   neon init -y --org-id <org-id> --project-id <project-id> --branch production --services postgres,object-storage
   neon deploy
   ```
   Ensure `.env` (and `backend/.env`) contains `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, and `AWS_REGION`.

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

## Seeded Users (Active User Switcher)

Use the **Active User Switcher** dropdown in the top navigation bar to switch accounts in one click (sent via `x-user-id` header):

| Name | Email | Notes |
| --- | --- | --- |
| **Alice Chen** | `alice@ajaia.test` | Default active user; owns *Q4 Product Roadmap & Launch Plan* (shared with Bob) |
| **Bob Miller** | `bob@ajaia.test` | Owns *Engineering Architecture Notes* |
| **Sara Khan** | `sara@ajaia.test` | Collaborator account for testing access control |

## Supported File Types for Import

- **Supported formats:** `.docx`, `.txt`, `.md` (max **2MB**)
- Uploaded files are stored in the private **Neon Object Storage** `uploads` bucket, opened directly in the **SuperDoc** document viewer & editor (with `.docx` round-trip saving and export), and linked to a presigned `"Original File ↗"` button in the editor header.
