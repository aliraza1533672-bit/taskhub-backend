const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../server");

describe("TaskHub API", () => {
  it("GET / should return welcome message", async () => {
    const response = await request(app).get("/");

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, "Welcome to TaskHub API");
  });

  it("GET /unknown should return 404", async () => {
    const response = await request(app).get("/unknown");

    assert.equal(response.statusCode, 404);
    assert.equal(response.body.success, false);
    assert.equal(response.body.message, "Route not found");
  });

  it("DELETE with invalid task ID should return 400", async () => {
    const response = await request(app).delete("/api/tasks/abc");

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.success, false);
    assert.equal(response.body.message, "Invalid task ID");
  });

  it("POST without a title should return 400", async () => {
    const response = await request(app)
      .post("/api/tasks")
      .send({ description: "Test description" });

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.success, false);
    assert.equal(
      response.body.message,
      "Task title is required and must be text"
    );
  });
});
