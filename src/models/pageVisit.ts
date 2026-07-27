import type Database from 'better-sqlite3';

export interface PageVisit {
  id: number;
  url: string;
  domain: string | null;
  title: string | null;
  summary: string | null;
  keywords: string[];
  topics: string[];
  entities: string[];
  readingDurationSeconds: number | null;
  visitCount: number;
  notes: string | null;
  highlights: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePageVisitInput {
  url: string;
  title?: string | null;
  summary?: string | null;
  keywords?: string[];
  topics?: string[];
  entities?: string[];
  readingDurationSeconds?: number | null;
  visitCount?: number;
  notes?: string | null;
  highlights?: string[];
}

export interface SearchPageVisitsQuery {
  q?: string;
  tags?: string[];
  topic?: string;
  domain?: string;
  dateFrom?: string;
  dateTo?: string;
}

interface PageVisitRow {
  id: number;
  url: string;
  domain: string | null;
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

function extractDomain(url: string): string | null {
  try {
    return new URL(url).hostname || null;
  } catch {
    return null;
  }
}

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toRangeStart(date: string): string {
  return DATE_ONLY_PATTERN.test(date) ? `${date}T00:00:00.000Z` : date;
}

function toRangeEnd(date: string): string {
  return DATE_ONLY_PATTERN.test(date) ? `${date}T23:59:59.999Z` : date;
}

function scoreRelevance(pageVisit: PageVisit, query: string): number {
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 0);

  if (terms.length === 0) {
    return 0;
  }

  const title = (pageVisit.title ?? '').toLowerCase();
  const summary = (pageVisit.summary ?? '').toLowerCase();
  const keywords = pageVisit.keywords.map((keyword) => keyword.toLowerCase());
  const topics = pageVisit.topics.map((topic) => topic.toLowerCase());
  const entities = pageVisit.entities.map((entity) => entity.toLowerCase());

  let score = 0;
  for (const term of terms) {
    if (title.includes(term)) score += 5;
    if (summary.includes(term)) score += 3;
    if (keywords.some((keyword) => keyword.includes(term))) score += 2;
    if (topics.some((topic) => topic.includes(term))) score += 1;
    if (entities.some((entity) => entity.includes(term))) score += 1;
  }

  return score;
}

function rowToPageVisit(row: PageVisitRow): PageVisit {
  return {
    id: row.id,
    url: row.url,
    domain: row.domain,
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

  create(input: CreatePageVisitInput): PageVisit {
    const stmt = this.db.prepare(`
      INSERT INTO page_visits
        (url, domain, title, summary, keywords, topics, entities, reading_duration_seconds, visit_count, notes, highlights)
      VALUES
        (@url, @domain, @title, @summary, @keywords, @topics, @entities, @readingDurationSeconds, @visitCount, @notes, @highlights)
    `);

    const result = stmt.run({
      url: input.url,
      domain: extractDomain(input.url),
      title: input.title ?? null,
      summary: input.summary ?? null,
      keywords: JSON.stringify(input.keywords ?? []),
      topics: JSON.stringify(input.topics ?? []),
      entities: JSON.stringify(input.entities ?? []),
      readingDurationSeconds: input.readingDurationSeconds ?? null,
      visitCount: input.visitCount ?? 1,
      notes: input.notes ?? null,
      highlights: JSON.stringify(input.highlights ?? []),
    });

    return this.getById(Number(result.lastInsertRowid))!;
  }

  getById(id: number): PageVisit | undefined {
    const row = this.db.prepare('SELECT * FROM page_visits WHERE id = ?').get(id) as PageVisitRow | undefined;
    return row ? rowToPageVisit(row) : undefined;
  }

  search(query: SearchPageVisitsQuery): PageVisit[] {
    const conditions: string[] = [];
    const params: Record<string, unknown> = {};

    if (query.domain) {
      conditions.push('domain = @domain');
      params.domain = query.domain;
    }

    if (query.topic) {
      conditions.push('EXISTS (SELECT 1 FROM json_each(topics) WHERE value = @topic)');
      params.topic = query.topic;
    }

    if (query.dateFrom) {
      conditions.push('created_at >= @dateFrom');
      params.dateFrom = toRangeStart(query.dateFrom);
    }

    if (query.dateTo) {
      conditions.push('created_at <= @dateTo');
      params.dateTo = toRangeEnd(query.dateTo);
    }

    (query.tags ?? []).forEach((tag, index) => {
      const param = `tag${index}`;
      conditions.push(`EXISTS (SELECT 1 FROM json_each(keywords) WHERE value = @${param})`);
      params[param] = tag;
    });

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = this.db.prepare(`SELECT * FROM page_visits ${where}`).all(params) as PageVisitRow[];
    const results = rows.map(rowToPageVisit);

    const q = query.q?.trim();
    if (q) {
      return results
        .map((pageVisit) => ({ pageVisit, score: scoreRelevance(pageVisit, q) }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ pageVisit }) => pageVisit);
    }

    return results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
