import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/db";

describe("Sharing & Role-Based Access Control Feature", () => {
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

  it("enforces unshared 403, VIEWER/COMMENTER/EDITOR roles, role updates, and owner-only rename/share/delete", async () => {
    const createRes = await request(app)
      .post("/api/documents")
      .set("x-user-id", aliceId)
      .send({ title: "Role Permissions Doc" });
    expect(createRes.status).toBe(201);
    const docId = createRes.body.document.id as string;
    createdDocIds.push(docId);

    // Sara cannot view before sharing (403)
    const unsharedGet = await request(app)
      .get(`/api/documents/${docId}`)
      .set("x-user-id", saraId);
    expect(unsharedGet.status).toBe(403);

    // Bob cannot share Alice's doc (403)
    const nonOwnerShare = await request(app)
      .post(`/api/documents/${docId}/shares`)
      .set("x-user-id", bobId)
      .send({ userId: saraId, role: "EDITOR" });
    expect(nonOwnerShare.status).toBe(403);

    // Alice shares with Sara as VIEWER
    const shareViewer = await request(app)
      .post(`/api/documents/${docId}/shares`)
      .set("x-user-id", aliceId)
      .send({ userId: saraId, role: "VIEWER" });
    expect(shareViewer.status).toBe(200);
    expect(shareViewer.body.document.shares[0].role).toBe("VIEWER");

    // VIEWER can read, but gets 403 on edit
    const viewerGet = await request(app)
      .get(`/api/documents/${docId}`)
      .set("x-user-id", saraId);
    expect(viewerGet.status).toBe(200);

    const viewerEdit = await request(app)
      .patch(`/api/documents/${docId}`)
      .set("x-user-id", saraId)
      .send({ content: "<p>Viewer attempt</p>" });
    expect(viewerEdit.status).toBe(403);

    // Alice upgrades Sara to COMMENTER -> still cannot edit content (403)
    const upgradeCommenter = await request(app)
      .patch(`/api/documents/${docId}/shares`)
      .set("x-user-id", aliceId)
      .send({ userId: saraId, role: "COMMENTER" });
    expect(upgradeCommenter.status).toBe(200);
    expect(upgradeCommenter.body.document.shares[0].role).toBe("COMMENTER");

    const commenterEdit = await request(app)
      .patch(`/api/documents/${docId}`)
      .set("x-user-id", saraId)
      .send({ content: "<p>Commenter attempt</p>" });
    expect(commenterEdit.status).toBe(403);

    // Alice upgrades Sara to EDITOR -> can edit content, still cannot rename or delete
    const upgradeEditor = await request(app)
      .patch(`/api/documents/${docId}/shares`)
      .set("x-user-id", aliceId)
      .send({ userId: saraId, role: "EDITOR" });
    expect(upgradeEditor.status).toBe(200);
    expect(upgradeEditor.body.document.shares[0].role).toBe("EDITOR");

    const editorEdit = await request(app)
      .patch(`/api/documents/${docId}`)
      .set("x-user-id", saraId)
      .send({ content: "<p>Sara edited</p>" });
    expect(editorEdit.status).toBe(200);

    const editorRename = await request(app)
      .patch(`/api/documents/${docId}`)
      .set("x-user-id", saraId)
      .send({ title: "Hijacked" });
    expect(editorRename.status).toBe(403);

    const editorDelete = await request(app)
      .delete(`/api/documents/${docId}`)
      .set("x-user-id", saraId);
    expect(editorDelete.status).toBe(403);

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
