import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/db";

describe("Collaboration Features (Comments, Versions, Presence)", () => {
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

  it("supports comments, resolve toggles, version history + restore, and presence heartbeat", async () => {
    // 1. Create doc -> records v1
    const createRes = await request(app)
      .post("/api/documents")
      .set("x-user-id", aliceId)
      .send({ title: "Collab Spec", content: "<p>Version one</p>" });
    expect(createRes.status).toBe(201);
    const docId = createRes.body.document.id as string;
    createdDocIds.push(docId);

    // Update doc -> records v2
    const updateRes = await request(app)
      .patch(`/api/documents/${docId}`)
      .set("x-user-id", aliceId)
      .send({ content: "<p>Version two</p>" });
    expect(updateRes.status).toBe(200);

    // Share with Bob (COMMENTER) and Sara (VIEWER)
    await request(app)
      .post(`/api/documents/${docId}/shares`)
      .set("x-user-id", aliceId)
      .send({ userId: bobId, role: "COMMENTER" });

    await request(app)
      .post(`/api/documents/${docId}/shares`)
      .set("x-user-id", aliceId)
      .send({ userId: saraId, role: "VIEWER" });

    // 2. Comments: Sara (VIEWER) gets 403; Bob (COMMENTER) can create & resolve
    const viewerComment = await request(app)
      .post(`/api/documents/${docId}/comments`)
      .set("x-user-id", saraId)
      .send({ content: "Viewer cannot comment" });
    expect(viewerComment.status).toBe(403);

    const bobComment = await request(app)
      .post(`/api/documents/${docId}/comments`)
      .set("x-user-id", bobId)
      .send({ content: "Please clarify section 2" });
    expect(bobComment.status).toBe(201);
    const commentId = bobComment.body.comment.id as string;

    const resolveRes = await request(app)
      .patch(`/api/documents/${docId}/comments/${commentId}`)
      .set("x-user-id", aliceId)
      .send({ resolved: true });
    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.comment.resolved).toBe(true);

    // 3. Version history & restore
    const versionsRes = await request(app)
      .get(`/api/documents/${docId}/versions`)
      .set("x-user-id", saraId);
    expect(versionsRes.status).toBe(200);
    expect(versionsRes.body.versions.length).toBeGreaterThanOrEqual(2);
    const v1 = versionsRes.body.versions.find(
      (v: { versionNumber: number }) => v.versionNumber === 1,
    );
    expect(v1).toBeDefined();

    // VIEWER cannot restore (403)
    const viewerRestore = await request(app)
      .post(`/api/documents/${docId}/versions/${v1.id}/restore`)
      .set("x-user-id", saraId);
    expect(viewerRestore.status).toBe(403);

    // Owner restores v1 -> content reverts to "<p>Version one</p>" and creates v3
    const ownerRestore = await request(app)
      .post(`/api/documents/${docId}/versions/${v1.id}/restore`)
      .set("x-user-id", aliceId);
    expect(ownerRestore.status).toBe(200);
    expect(ownerRestore.body.restoredFrom).toBe(1);
    expect(ownerRestore.body.document.content).toBe("<p>Version one</p>");

    // 4. Presence heartbeat, list, and leave
    const hbAlice = await request(app)
      .post(`/api/documents/${docId}/presence`)
      .set("x-user-id", aliceId)
      .send({ mode: "editing" });
    expect(hbAlice.status).toBe(200);

    const hbBob = await request(app)
      .post(`/api/documents/${docId}/presence`)
      .set("x-user-id", bobId)
      .send({ mode: "suggesting" });
    expect(hbBob.status).toBe(200);
    expect(hbBob.body.active.length).toBe(2);

    const leaveBob = await request(app)
      .delete(`/api/documents/${docId}/presence`)
      .set("x-user-id", bobId);
    expect(leaveBob.status).toBe(200);

    const listPresence = await request(app)
      .get(`/api/documents/${docId}/presence`)
      .set("x-user-id", aliceId);
    expect(listPresence.status).toBe(200);
    expect(listPresence.body.active.length).toBe(1);
    expect(listPresence.body.active[0].mode).toBe("editing");
  });
});
