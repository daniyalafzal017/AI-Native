import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/db";
import { importFileMetaSchema } from "../src/features/file-import/markdown.parser";

describe("File Import Feature (Neon Object Storage)", () => {
  let aliceId = "";
  const createdDocIds: string[] = [];

  beforeAll(async () => {
    const alice = await prisma.user.findUnique({
      where: { email: "alice@ajaia.test" },
    });
    if (!alice) throw new Error("Seeded user Alice not found");
    aliceId = alice.id;
  });

  afterAll(async () => {
    if (createdDocIds.length > 0) {
      await prisma.document.deleteMany({
        where: { id: { in: createdDocIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("accepts .docx, .txt, .md metadata and rejects .doc, .exe, .pdf with 400", async () => {
    expect(() =>
      importFileMetaSchema.parse({ fileName: "report.docx", size: 1024 }),
    ).not.toThrow();
    expect(() =>
      importFileMetaSchema.parse({ fileName: "notes.txt", size: 1024 }),
    ).not.toThrow();
    expect(() =>
      importFileMetaSchema.parse({ fileName: "readme.md", size: 1024 }),
    ).not.toThrow();

    const docRes = await request(app)
      .post("/api/documents/import")
      .set("x-user-id", aliceId)
      .attach("file", Buffer.from("legacy doc"), "legacy.doc");

    expect(docRes.status).toBe(400);
    expect(docRes.body.error).toContain("Supported formats: .docx, .txt, .md");

    const exeRes = await request(app)
      .post("/api/documents/import")
      .set("x-user-id", aliceId)
      .attach("file", Buffer.from("binary"), "malware.exe");

    expect(exeRes.status).toBe(400);
    expect(exeRes.body.error).toContain("Supported formats: .docx, .txt, .md");

    const pdfRes = await request(app)
      .post("/api/documents/import")
      .set("x-user-id", aliceId)
      .attach("file", Buffer.from("%PDF-1.4"), "spec.pdf");

    expect(pdfRes.status).toBe(400);

    // Corrupted .docx returns clean 400 rather than 500
    const badDocxRes = await request(app)
      .post("/api/documents/import")
      .set("x-user-id", aliceId)
      .attach("file", Buffer.from("not-a-zip"), "broken.docx");

    expect(badDocxRes.status).toBe(400);
    expect(badDocxRes.body.error).toContain("Unable to read .docx file");
  });

  it("uploads .md file to Neon Object Storage, parses to HTML, and returns presigned URL", async () => {
    const importRes = await request(app)
      .post("/api/documents/import")
      .set("x-user-id", aliceId)
      .attach(
        "file",
        Buffer.from("# FDA Notes\n\n- Item one\n- **Item two**"),
        "fda-notes.md",
      );

    expect(importRes.status).toBe(201);
    const docId = importRes.body.document.id as string;
    createdDocIds.push(docId);

    expect(importRes.body.document.title).toBe("fda notes");
    expect(importRes.body.document.sourceFileName).toBe("fda-notes.md");
    expect(importRes.body.document.sourceFileKey).toContain("documents/");
    expect(importRes.body.document.content).toContain("<h1>FDA Notes</h1>");

    const sourceRes = await request(app)
      .get(`/api/documents/${docId}/source-file`)
      .set("x-user-id", aliceId);

    expect(sourceRes.status).toBe(200);
    expect(sourceRes.body.url).toMatch(/^https?:\/\//);
    expect(sourceRes.body.fileName).toBe("fda-notes.md");
  });
});
