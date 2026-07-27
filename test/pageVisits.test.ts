import { beforeEach, describe, expect, it } from "vitest";
import Database from "better-sqlite3";
import { SCHEMA_SQL } from "../src/db/schema";
import { PageVisitRepository } from "../src/db/pageVisits";

describe("PageVisitRepository", () => {
  let db: Database.Database;
  let repo: PageVisitRepository;

  beforeEach(() => {
    db = new Database(":memory:");
    db.exec(SCHEMA_SQL);
    repo = new PageVisitRepository(db);
  });

  it("stores and retrieves a page visit by id", () => {
    const created = repo.create({
      url: "https://example.com/oauth",
      title: "OAuth Explained",
      summary: "A guide to OAuth flows.",
      keywords: ["oauth", "auth"],
      topics: ["security"],
      entities: ["OAuth"],
      readingDurationSeconds: 240,
      notes: "good reference",
      highlights: ["the refresh token section"],
    });

    expect(created.id).toBeTypeOf("number");
    expect(created.visitCount).toBe(1);

    const fetched = repo.getById(created.id);
    expect(fetched).toEqual(created);
  });

  it("retrieves a page visit by url", () => {
    const created = repo.create({ url: "https://example.com/jwt" });
    const fetched = repo.getByUrl("https://example.com/jwt");
    expect(fetched?.id).toBe(created.id);
  });

  it("defaults array and scalar fields when not provided", () => {
    const created = repo.create({ url: "https://example.com/minimal" });
    expect(created.keywords).toEqual([]);
    expect(created.topics).toEqual([]);
    expect(created.entities).toEqual([]);
    expect(created.highlights).toEqual([]);
    expect(created.title).toBeNull();
    expect(created.readingDurationSeconds).toBeNull();
  });

  it("returns undefined for records that do not exist", () => {
    expect(repo.getById(999)).toBeUndefined();
    expect(repo.getByUrl("https://missing.example.com")).toBeUndefined();
  });

  it("reports the count of stored page visits, starting empty", () => {
    expect(repo.count()).toBe(0);
    repo.create({ url: "https://example.com/a" });
    expect(repo.count()).toBe(1);
  });
});
