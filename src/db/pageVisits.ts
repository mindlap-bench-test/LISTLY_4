import type Database from "better-sqlite3";
import type { NewPageVisit, PageVisit } from "../types";

interface PageVisitRow {
  id: number;
  url: string;
  title: string | null;
  summary: string | null;
  keywords: string;
  topics: string;
  entities: string;
  reading_duration_seconds: number | null;
  visit_count: number;
  notes: string | null;
  highlights: string;
  created_at: string;
  updated_at: string;
}

function rowToPageVisit(row: PageVisitRow): PageVisit {
  return {
    id: row.id,
    url: row.url,
    title: row.title,
    summary: row.summary,
    keywords: JSON.parse(row.keywords),
    topics: JSON.parse(row.topics),
    entities: JSON.parse(row.entities),
    readingDurationSeconds: row.reading_duration_seconds,
    visitCount: row.visit_count,
    notes: row.notes,
    highlights: JSON.parse(row.highlights),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class PageVisitRepository {
  constructor(private readonly db: Database.Database) {}

  create(input: NewPageVisit): PageVisit {
    const stmt = this.db.prepare(`
      INSERT INTO page_visits (
        url, title, summary, keywords, topics, entities,
        reading_duration_seconds, notes, highlights
      ) VALUES (
        @url, @title, @summary, @keywords, @topics, @entities,
        @readingDurationSeconds, @notes, @highlights
      )
    `);

    const result = stmt.run({
      url: input.url,
      title: input.title ?? null,
      summary: input.summary ?? null,
      keywords: JSON.stringify(input.keywords ?? []),
      topics: JSON.stringify(input.topics ?? []),
      entities: JSON.stringify(input.entities ?? []),
      readingDurationSeconds: input.readingDurationSeconds ?? null,
      notes: input.notes ?? null,
      highlights: JSON.stringify(input.highlights ?? []),
    });

    return this.getById(result.lastInsertRowid as number)!;
  }

  getById(id: number): PageVisit | undefined {
    const row = this.db
      .prepare("SELECT * FROM page_visits WHERE id = ?")
      .get(id) as PageVisitRow | undefined;
    return row ? rowToPageVisit(row) : undefined;
  }

  getByUrl(url: string): PageVisit | undefined {
    const row = this.db
      .prepare("SELECT * FROM page_visits WHERE url = ?")
      .get(url) as PageVisitRow | undefined;
    return row ? rowToPageVisit(row) : undefined;
  }

  count(): number {
    const row = this.db
      .prepare("SELECT COUNT(*) as count FROM page_visits")
      .get() as { count: number };
    return row.count;
  }
}
