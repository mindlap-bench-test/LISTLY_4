import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import Database from "better-sqlite3";
import { SCHEMA_SQL } from "../src/db/schema";
import { PageVisitRepository } from "../src/db/pageVisits";
import { createApp } from "../src/app";

describe("app", () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    const db = new Database(":memory:");
    db.exec(SCHEMA_SQL);
    app = createApp(new PageVisitRepository(db));
  });

  it("boots with an empty state", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ app: "Website Memory", status: "ready", pageCount: 0 });
  });

  it("stores and retrieves a page visit through the API", async () => {
    const createRes = await request(app)
      .post("/api/page-visits")
      .send({ url: "https://example.com/react-perf", title: "React Performance Tips" });
    expect(createRes.status).toBe(201);
    expect(createRes.body.url).toBe("https://example.com/react-perf");

    const getRes = await request(app).get(`/api/page-visits/${createRes.body.id}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.url).toBe("https://example.com/react-perf");
  });

  it("rejects creating a page visit without a url", async () => {
    const res = await request(app).post("/api/page-visits").send({});
    expect(res.status).toBe(400);
  });

  it("returns 404 for a missing page visit", async () => {
    const res = await request(app).get("/api/page-visits/999");
    expect(res.status).toBe(404);
  });
});
