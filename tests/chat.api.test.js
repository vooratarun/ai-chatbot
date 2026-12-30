import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

// These tests exercise HTTP validation and health checks without calling the LLM.
describe("HTTP API", () => {
  it("reports healthy", async () => {
    const response = await request(app).get("/health");
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("healthy");
  });

  it("rejects an empty message before reaching the service", async () => {
    const response = await request(app)
      .post("/api/conversations/00000000-0000-0000-0000-000000000000/messages")
      .send({ message: "" });
    expect(response.status).toBe(400);
  });
});
