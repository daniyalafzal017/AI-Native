import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/prisma";
import { ACTIVE_USER_HEADER } from "@/lib/auth";
import { POST as createDocument } from "@/app/api/documents/route";
import {
  GET as getDocument,
  PATCH as updateDocument,
  DELETE as deleteDocument,
} from "@/app/api/documents/[id]/route";
import { POST as importDocument } from "@/app/api/documents/import/route";
import { GET as getSourceFile } from "@/app/api/documents/[id]/source-file/route";
import {
  POST as shareDocument,
  DELETE as unshareDocument,
} from "@/app/api/documents/[id]/shares/route";

// Load .env so Prisma & S3 credentials are available inside Vitest
function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

describe("CollabDocs API & Neon Integration", () => {
  let aliceId = "";
  let bobId = "";
  let saraId = "";
  const createdDocIds: string[] = [];

  beforeAll(async () => {
    const users = await prisma.user.findMany({
      where: {
        email: {
          in: ["alice@ajaia.test", "bob@ajaia.test", "sara@ajaia.test"],
        },
      },
    });
    const alice = users.find((u) => u.email === "alice@ajaia.test");
    const bob = users.find((u) => u.email === "bob@ajaia.test");
    const sara = users.find((u) => u.email === "sara@ajaia.test");

    if (!alice || !bob || !sara) {
      throw new Error("Seeded users not found. Run `npx prisma db seed` first.");
    }
    aliceId = alice.id;
    bobId = bob.id;
    saraId = sara.id;
  });

  afterAll(async () => {
    if (createdDocIds.length > 0) {
      await prisma.document.deleteMany({
        where: { id: { in: createdDocIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("1. creates and persists a document with rich-text content in Neon Postgres", async () => {
    const createReq = new Request("http://localhost/api/documents", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [ACTIVE_USER_HEADER]: aliceId,
      },
      body: JSON.stringify({
        title: "Vitest Persistence Doc",
        content: "<h1>Hello</h1><p>Persisted in Neon</p>",
      }),
    });

    const createRes = await createDocument(createReq);
    expect(createRes.status).toBe(201);
    const createdJson = await createRes.json();
    const docId = createdJson.document.id as string;
    createdDocIds.push(docId);

    expect(createdJson.document.title).toBe("Vitest Persistence Doc");
    expect(createdJson.document.ownerId).toBe(aliceId);

    // Update content & reload via GET
    const patchReq = new Request(`http://localhost/api/documents/${docId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        [ACTIVE_USER_HEADER]: aliceId,
      },
      body: JSON.stringify({
        content: "<h1>Hello</h1><p>Updated content</p>",
      }),
    });
    const patchRes = await updateDocument(patchReq, {
      params: Promise.resolve({ id: docId }),
    });
    expect(patchRes.status).toBe(200);

    const getReq = new Request(`http://localhost/api/documents/${docId}`, {
      headers: { [ACTIVE_USER_HEADER]: aliceId },
    });
    const getRes = await getDocument(getReq, {
      params: Promise.resolve({ id: docId }),
    });
    expect(getRes.status).toBe(200);
    const fetched = await getRes.json();
    expect(fetched.document.content).toBe("<h1>Hello</h1><p>Updated content</p>");
  });

  it("2. validates file extensions and imports .md files via Neon Object Storage", async () => {
    // Reject unsupported .exe file
    const badForm = new FormData();
    badForm.append(
      "file",
      new File(["binary"], "malware.exe", { type: "application/octet-stream" }),
    );
    const badReq = new Request("http://localhost/api/documents/import", {
      method: "POST",
      headers: { [ACTIVE_USER_HEADER]: aliceId },
      body: badForm,
    });
    const badRes = await importDocument(badReq);
    expect(badRes.status).toBe(400);
    const badJson = await badRes.json();
    expect(badJson.error).toContain("Supported formats: .txt, .md");

    // Reject unsupported .pdf file
    const pdfForm = new FormData();
    pdfForm.append(
      "file",
      new File(["%PDF-1.4"], "spec.pdf", { type: "application/pdf" }),
    );
    const pdfReq = new Request("http://localhost/api/documents/import", {
      method: "POST",
      headers: { [ACTIVE_USER_HEADER]: aliceId },
      body: pdfForm,
    });
    const pdfRes = await importDocument(pdfReq);
    expect(pdfRes.status).toBe(400);

    // Accept .md file -> uploads to Neon Object Storage & creates Postgres record
    const mdForm = new FormData();
    mdForm.append(
      "file",
      new File(
        ["# Imported Title\n\n- First item\n- **Second** item"],
        "meeting-notes.md",
        { type: "text/markdown" },
      ),
    );
    const mdReq = new Request("http://localhost/api/documents/import", {
      method: "POST",
      headers: { [ACTIVE_USER_HEADER]: aliceId },
      body: mdForm,
    });
    const mdRes = await importDocument(mdReq);
    expect(mdRes.status).toBe(201);
    const mdJson = await mdRes.json();
    const docId = mdJson.document.id as string;
    createdDocIds.push(docId);

    expect(mdJson.document.title).toBe("meeting notes");
    expect(mdJson.document.sourceFileName).toBe("meeting-notes.md");
    expect(mdJson.document.sourceFileKey).toContain("documents/");
    expect(mdJson.document.content).toContain("<h1>Imported Title</h1>");

    // Verify presigned source-file URL generation
    const sourceReq = new Request(
      `http://localhost/api/documents/${docId}/source-file`,
      { headers: { [ACTIVE_USER_HEADER]: aliceId } },
    );
    const sourceRes = await getSourceFile(sourceReq, {
      params: Promise.resolve({ id: docId }),
    });
    expect(sourceRes.status).toBe(200);
    const sourceJson = await sourceRes.json();
    expect(sourceJson.url).toMatch(/^https?:\/\//);
    expect(sourceJson.fileName).toBe("meeting-notes.md");
  });

  it("3. enforces sharing & authorization (403 for unshared user, access once shared, owner-only rename/delete)", async () => {
    const createReq = new Request("http://localhost/api/documents", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [ACTIVE_USER_HEADER]: aliceId,
      },
      body: JSON.stringify({ title: "Private Doc" }),
    });
    const createRes = await createDocument(createReq);
    const { document } = await createRes.json();
    const docId = document.id as string;
    createdDocIds.push(docId);

    // Sara (unshared) gets 403 Forbidden
    const unsharedGet = await getDocument(
      new Request(`http://localhost/api/documents/${docId}`, {
        headers: { [ACTIVE_USER_HEADER]: saraId },
      }),
      { params: Promise.resolve({ id: docId }) },
    );
    expect(unsharedGet.status).toBe(403);

    // Bob cannot share Alice's document (403)
    const nonOwnerShare = await shareDocument(
      new Request(`http://localhost/api/documents/${docId}/shares`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [ACTIVE_USER_HEADER]: bobId,
        },
        body: JSON.stringify({ userId: saraId }),
      }),
      { params: Promise.resolve({ id: docId }) },
    );
    expect(nonOwnerShare.status).toBe(403);

    // Alice shares with Sara
    const ownerShare = await shareDocument(
      new Request(`http://localhost/api/documents/${docId}/shares`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [ACTIVE_USER_HEADER]: aliceId,
        },
        body: JSON.stringify({ userId: saraId }),
      }),
      { params: Promise.resolve({ id: docId }) },
    );
    expect(ownerShare.status).toBe(200);

    // Sara can now view and edit content
    const sharedGet = await getDocument(
      new Request(`http://localhost/api/documents/${docId}`, {
        headers: { [ACTIVE_USER_HEADER]: saraId },
      }),
      { params: Promise.resolve({ id: docId }) },
    );
    expect(sharedGet.status).toBe(200);

    const sharedEdit = await updateDocument(
      new Request(`http://localhost/api/documents/${docId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          [ACTIVE_USER_HEADER]: saraId,
        },
        body: JSON.stringify({ content: "<p>Sara edited this</p>" }),
      }),
      { params: Promise.resolve({ id: docId }) },
    );
    expect(sharedEdit.status).toBe(200);

    // Sara cannot rename or delete Alice's document (403)
    const sharedRename = await updateDocument(
      new Request(`http://localhost/api/documents/${docId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          [ACTIVE_USER_HEADER]: saraId,
        },
        body: JSON.stringify({ title: "Hijacked Title" }),
      }),
      { params: Promise.resolve({ id: docId }) },
    );
    expect(sharedRename.status).toBe(403);

    const sharedDelete = await deleteDocument(
      new Request(`http://localhost/api/documents/${docId}`, {
        method: "DELETE",
        headers: { [ACTIVE_USER_HEADER]: saraId },
      }),
      { params: Promise.resolve({ id: docId }) },
    );
    expect(sharedDelete.status).toBe(403);

    // Alice revokes Sara's access -> Sara gets 403 again
    const revokeRes = await unshareDocument(
      new Request(
        `http://localhost/api/documents/${docId}/shares?userId=${saraId}`,
        {
          method: "DELETE",
          headers: { [ACTIVE_USER_HEADER]: aliceId },
        },
      ),
      { params: Promise.resolve({ id: docId }) },
    );
    expect(revokeRes.status).toBe(200);

    const revokedGet = await getDocument(
      new Request(`http://localhost/api/documents/${docId}`, {
        headers: { [ACTIVE_USER_HEADER]: saraId },
      }),
      { params: Promise.resolve({ id: docId }) },
    );
    expect(revokedGet.status).toBe(403);
  });
});
