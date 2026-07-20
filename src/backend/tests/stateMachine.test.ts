import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import { createApp } from "../src/app";
import { createTestContext, insertTicket, TestContext } from "./helpers/testDb";

describe("Status State Machine — Integration Tests", () => {
  let ctx: TestContext;
  let app: Express;

  beforeEach(() => {
    ctx = createTestContext();
    app = createApp(ctx.pool);
  });

  // ── Valid transitions ──────────────────────────────────────────────────

  it("Open → In Progress returns 200 with updated status", async () => {
    const id = insertTicket(ctx.mem, "Open");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "In Progress" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("In Progress");
  });

  it("In Progress → Resolved returns 200", async () => {
    const id = insertTicket(ctx.mem, "In Progress");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "Resolved" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("Resolved");
  });

  it("Resolved → Closed returns 200", async () => {
    const id = insertTicket(ctx.mem, "Resolved");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "Closed" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("Closed");
  });

  it("Open → Cancelled returns 200", async () => {
    const id = insertTicket(ctx.mem, "Open");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "Cancelled" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("Cancelled");
  });

  it("In Progress → Cancelled returns 200", async () => {
    const id = insertTicket(ctx.mem, "In Progress");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "Cancelled" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("Cancelled");
  });

  // ── Invalid transitions ────────────────────────────────────────────────

  it("Open → Resolved returns 422", async () => {
    const id = insertTicket(ctx.mem, "Open");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "Resolved" });
    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/Cannot transition/);
  });

  it("Open → Closed returns 422", async () => {
    const id = insertTicket(ctx.mem, "Open");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "Closed" });
    expect(res.status).toBe(422);
  });

  it("In Progress → Open (reverse) returns 422", async () => {
    const id = insertTicket(ctx.mem, "In Progress");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "Open" });
    expect(res.status).toBe(422);
  });

  it("Resolved → In Progress (reverse) returns 422", async () => {
    const id = insertTicket(ctx.mem, "Resolved");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "In Progress" });
    expect(res.status).toBe(422);
  });

  it("Resolved → Open (reverse) returns 422", async () => {
    const id = insertTicket(ctx.mem, "Resolved");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "Open" });
    expect(res.status).toBe(422);
  });

  it("Closed is terminal — all transitions return 422", async () => {
    const id = insertTicket(ctx.mem, "Closed");
    for (const status of ["Open", "In Progress", "Resolved", "Cancelled"]) {
      const res = await request(app)
        .patch(`/api/tickets/${id}/status`)
        .send({ status });
      expect(res.status).toBe(422);
    }
  });

  it("Cancelled is terminal — all transitions return 422", async () => {
    const id = insertTicket(ctx.mem, "Cancelled");
    for (const status of ["Open", "In Progress", "Resolved", "Closed"]) {
      const res = await request(app)
        .patch(`/api/tickets/${id}/status`)
        .send({ status });
      expect(res.status).toBe(422);
    }
  });

  it("Invalid status value returns 400", async () => {
    const id = insertTicket(ctx.mem, "Open");
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "Banana" });
    expect(res.status).toBe(400);
  });

  it("Non-existent ticket returns 404", async () => {
    const res = await request(app)
      .patch("/api/tickets/99999/status")
      .send({ status: "In Progress" });
    expect(res.status).toBe(404);
  });
});

describe("Ticket Validation & CRUD — Integration Tests", () => {
  let ctx: TestContext;
  let app: Express;

  beforeEach(() => {
    ctx = createTestContext();
    app = createApp(ctx.pool);
  });

  it("Create without title returns 400", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .send({ description: "desc", createdBy: 1 });
    expect(res.status).toBe(400);
  });

  it("Create without description returns 400", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .send({ title: "title", createdBy: 1 });
    expect(res.status).toBe(400);
  });

  it("Create without createdBy returns 400", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .send({ title: "title", description: "desc" });
    expect(res.status).toBe(400);
  });

  it("Create with empty title string returns 400", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .send({ title: "   ", description: "desc", createdBy: 1 });
    expect(res.status).toBe(400);
  });

  it("Create with non-existent createdBy returns 400", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .send({ title: "title", description: "desc", createdBy: 999 });
    expect(res.status).toBe(400);
  });

  it("Create with valid data returns 201 with status Open and priority Medium", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .send({
        title: "Valid ticket",
        description: "Valid description",
        createdBy: 1,
      });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.status).toBe("Open");
    expect(res.body.priority).toBe("Medium");
  });

  it("List tickets returns an array", async () => {
    const res = await request(app).get("/api/tickets");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("Keyword search filters results", async () => {
    await request(app)
      .post("/api/tickets")
      .send({
        title: "UniqueKeywordZZZ",
        description: "generic",
        createdBy: 1,
      });
    await request(app)
      .post("/api/tickets")
      .send({ title: "Other", description: "nothing here", createdBy: 1 });

    const res = await request(app).get("/api/tickets?q=UniqueKeywordZZZ");
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe("UniqueKeywordZZZ");
  });

  it("Status filter restricts results", async () => {
    await request(app)
      .post("/api/tickets")
      .send({ title: "A", description: "a", createdBy: 1 });
    const res = await request(app).get("/api/tickets?status=Open");
    expect(res.status).toBe(200);
    expect(res.body.every((t: { status: string }) => t.status === "Open")).toBe(
      true,
    );
  });

  it("Filter by invalid status value returns 400", async () => {
    const res = await request(app).get("/api/tickets?status=Nope");
    expect(res.status).toBe(400);
  });

  it("Add comment to ticket returns 201 and appears in detail", async () => {
    const created = await request(app)
      .post("/api/tickets")
      .send({ title: "Comment target", description: "desc", createdBy: 1 });
    const id = created.body.id;

    const commentRes = await request(app)
      .post(`/api/tickets/${id}/comments`)
      .send({ message: "First comment", createdBy: 2 });
    expect(commentRes.status).toBe(201);
    expect(commentRes.body.message).toBe("First comment");

    const detail = await request(app).get(`/api/tickets/${id}`);
    expect(detail.status).toBe(200);
    expect(detail.body.comments.length).toBe(1);
    expect(detail.body.comments[0].message).toBe("First comment");
  });

  it("Get non-existent ticket returns 404", async () => {
    const res = await request(app).get("/api/tickets/99999");
    expect(res.status).toBe(404);
  });
});
