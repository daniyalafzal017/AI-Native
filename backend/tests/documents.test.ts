import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/db";

describe("Documents Feature", () => {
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

  it("creates, renames, and persists rich-text formatting in Neon Postgres", async () => {
    const createRes = await request(app)
      .post("/api/documents")
      .set("x-user-id", aliceId)
      .send({
        title: "FDA Test Doc",
        content: "<h1>Heading</h1><p>Initial body</p>",
      });

    expect(createRes.status).toBe(201);
    const docId = createRes.body.document.id as string;
    createdDocIds.push(docId);
    expect(createRes.body.document.title).toBe("FDA Test Doc");

    const patchRes = await request(app)
      .patch(`/api/documents/${docId}`)
      .set("x-user-id", aliceId)
      .send({
        title: "Renamed FDA Doc",
        content: "<h1>Heading</h1><p><strong>Bold</strong> &amp; <u>underlined</u></p>",
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.document.title).toBe("Renamed FDA Doc");

    const getRes = await request(app)
      .get(`/api/documents/${docId}`)
      .set("x-user-id", aliceId);

    expect(getRes.status).toBe(200);
    expect(getRes.body.document.title).toBe("Renamed FDA Doc");
    expect(getRes.body.document.content).toContain("<strong>Bold</strong>");
  });
});
