import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/features/auth/password.util";

const prisma = new PrismaClient();

async function main() {
  const defaultPasswordHash = hashPassword("password123");

  const alice = await prisma.user.upsert({
    where: { email: "alice@ajaia.test" },
    update: {
      name: "Alice Chen",
      avatarColor: "#2563eb",
      passwordHash: defaultPasswordHash,
    },
    create: {
      name: "Alice Chen",
      email: "alice@ajaia.test",
      passwordHash: defaultPasswordHash,
      avatarColor: "#2563eb",
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@ajaia.test" },
    update: {
      name: "Bob Miller",
      avatarColor: "#059669",
      passwordHash: defaultPasswordHash,
    },
    create: {
      name: "Bob Miller",
      email: "bob@ajaia.test",
      passwordHash: defaultPasswordHash,
      avatarColor: "#059669",
    },
  });

  await prisma.user.upsert({
    where: { email: "sara@ajaia.test" },
    update: {
      name: "Sara Khan",
      avatarColor: "#7c3aed",
      passwordHash: defaultPasswordHash,
    },
    create: {
      name: "Sara Khan",
      email: "sara@ajaia.test",
      passwordHash: defaultPasswordHash,
      avatarColor: "#7c3aed",
    },
  });

  await prisma.document.upsert({
    where: { id: "seed-doc-alice-1" },
    update: {},
    create: {
      id: "seed-doc-alice-1",
      title: "Q4 Product Roadmap & Launch Plan",
      ownerId: alice.id,
      content: `<h1>Q4 Product Roadmap &amp; Launch Plan</h1><p>Welcome to the collaborative workspace. This document outlines our key milestones for the upcoming release.</p><h2>Core Objectives</h2><ul><li><p><strong>Rich-Text Editing:</strong> Deliver a clean, distraction-free writing experience with auto-save.</p></li><li><p><strong>Neon Postgres &amp; Storage:</strong> Persist documents and imported source files on the same Neon branch.</p></li><li><p><strong>Controlled Sharing:</strong> Allow document owners to invite collaborators and manage access.</p></li></ul><h2>Launch Checklist</h2><ol><li><p>Finalize schema and database seeders</p></li><li><p>Verify <u>presigned URL</u> downloads for imported files</p></li><li><p>Run automated Vitest suite before production build</p></li></ol>`,
      shares: {
        create: {
          userId: bob.id,
        },
      },
    },
  });

  await prisma.document.upsert({
    where: { id: "seed-doc-bob-1" },
    update: {},
    create: {
      id: "seed-doc-bob-1",
      title: "Engineering Architecture Notes",
      ownerId: bob.id,
      content: `<h1>Engineering Architecture Notes</h1><p>Overview of how our Express backend and Next.js frontend connect to Neon Postgres and Neon Object Storage.</p><h2>Storage Pattern</h2><p>Uploaded <code>.txt</code> and <code>.md</code> files are stored in the private <strong>uploads</strong> bucket via S3-compatible APIs with <em>path-style addressing</em> enabled. Postgres stores the object key, and authorized users receive short-lived presigned download URLs on demand.</p>`,
    },
  });

  console.log("Seeded users (Alice, Bob, Sara) and 2 sample documents.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
