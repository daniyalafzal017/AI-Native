import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/db";

describe("Sharing & Access Control Feature", () => {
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
    if (!alice || !bob || !sara) throw new Error("Seeded users not found");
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

  it("returns 403 for unshared users, allows read/edit once shared, and restricts rename/share/delete to owner", async () => {
    const createRes = await request(app)
      .post("/api/documents")
      .set("x-user-id", aliceId)
      .send({ title: "Private Doc" });
    const docId = createRes.body.document.id as string;
    createdDocIds.push(docId);

    // Sara cannot view (403)
    const unsharedGet = await request(app)
      .get(`/api/documents/${docId}`)
      .set("x-user-id", saraId);
    expect(unsharedGet.status).toBe(403);

    // Bob cannot share Alice's doc (403)
    const nonOwnerShare = await request(app)
      .post(`/api/documents/${docId}/shares`)
      .set("x-user-id", bobId)
      .send({ userId: saraId });
    expect(nonOwnerShare.status).toBe(403);

    // Alice shares with Sara
    const shareRes = await request(app)
      .post(`/api/documents/${docId}/shares`)
      .set("x-user-id", aliceId)
      .send({ userId: saraId });
    expect(shareRes.status).toBe(200);

    // Sara can now view and edit content
    const sharedGet = await request(app)
      .get(`/api/documents/${docId}`)
      .set("x-user-id", saraId);
    expect(sharedGet.status).toBe(200);

    const sharedEdit = await request(app)
      .patch(`/api/documents/${docId}`)
      .set("x-user-id", saraId)
      .send({ content: "<p>Sara edited</p>" });
    expect(sharedEdit.status).toBe(200);

    // Sara cannot rename or delete (403)
    const sharedRename = await request(app)
      .patch(`/api/documents/${docId}`)
      .set("x-user-id", saraId)
      .send({ title: "Hijacked" });
    expect(sharedRename.status).toBe(403);

    const sharedDelete = await request(app)
      .delete(`/api/documents/${docId}`)
      .set("x-user-id", saraId);
    expect(sharedDelete.status).toBe(403);

    // Alice revokes access -> Sara gets 403 again
    const revokeRes = await request(app)
      .delete(`/api/documents/${docId}/shares?userId=${saraId}`)
      .set("x-user-id", aliceId);
    expect(revokeRes.status).toBe(200);

    const revokedGet = await request(app)
      .get(`/api/documents/${docId}`)
      .set("x-user-id", saraId);
    expect(revokedGet.status).toBe(403);
  });
});
