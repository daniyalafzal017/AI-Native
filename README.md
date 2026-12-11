# CollabDocs

A clean, modern, full-stack collaborative document editor inspired by Google Docs, built with **Next.js (App Router)**, **TipTap**, **Tailwind CSS**, **Prisma**, **Neon Postgres**, and **Neon Object Storage**.

## Tech Stack

- **Framework:** Next.js (App Router) with TypeScript (Node.js runtime)
- **UI & Styling:** Tailwind CSS, Lucide React icons, Sonner toast notifications
- **Rich-Text Editor:** TipTap (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-underline`, `@tiptap/extension-placeholder`)
- **Database & ORM:** Neon Postgres (pooled + direct URLs) via Prisma
- **File Storage:** Neon Object Storage (`uploads` private bucket) via `@aws-sdk/client-s3` (`forcePathStyle: true`) and `@aws-sdk/s3-request-presigner`
- **Validation & Testing:** Zod + Vitest

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Provision Neon Postgres & Object Storage (via Neon CLI):**
   ```bash
   neon init -y --org-id <org-id> --project-id <project-id> --branch production --services postgres,object-storage
   neon deploy
   ```
   Ensure `.env` and `.env.local` contain `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, and `AWS_REGION`.

3. **Push Prisma schema and seed initial data:**
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Run tests & production build:**
   ```bash
   npm test
   npm run build
   ```

## Seeded Users (Active User Switcher)

Use the **Active User Switcher** dropdown in the top navigation bar to switch between the 3 seeded accounts with one click:

| Name | Email | Notes |
| --- | --- | --- |
| **Alice Chen** | `alice@ajaia.test` | Default active user; owns *Q4 Product Roadmap & Launch Plan* (shared with Bob) |
| **Bob Miller** | `bob@ajaia.test` | Owns *Engineering Architecture Notes* |
| **Sara Khan** | `sara@ajaia.test` | Collaborator account for testing access control |

## Supported File Types for Import

- **Supported formats:** `.txt`, `.md` (max **2MB**)
- Uploaded files are stored in the private **Neon Object Storage** `uploads` bucket, converted to TipTap-compatible HTML, and linked to the document via a presigned `"Original File ↗"` download button in the editor header.
