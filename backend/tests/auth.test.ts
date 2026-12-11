import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/db";

describe("Auth Register & Login Feature", () => {
  const testEmail = `vitest-user-${Date.now()}@ajaia.test`;

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });
    await prisma.$disconnect();
  });

  it("registers a new user, rejects duplicate email, and logs in with valid credentials", async () => {
    const regRes = await request(app).post("/api/users/register").send({
      name: "Test Reviewer",
      email: testEmail,
      password: "secret123",
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.user.email).toBe(testEmail);
    expect(regRes.body.user.passwordHash).toBeUndefined();

    const dupRes = await request(app).post("/api/users/register").send({
      name: "Test Reviewer",
      email: testEmail,
      password: "secret123",
    });
    expect(dupRes.status).toBe(400);

    const badLogin = await request(app).post("/api/users/login").send({
      email: testEmail,
      password: "wrongpassword",
    });
    expect(badLogin.status).toBe(401);

    const goodLogin = await request(app).post("/api/users/login").send({
      email: testEmail,
      password: "secret123",
    });
    expect(goodLogin.status).toBe(200);
    expect(goodLogin.body.user.id).toBe(regRes.body.user.id);
  });
});
