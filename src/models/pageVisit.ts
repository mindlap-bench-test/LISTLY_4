import type Database from 'better-sqlite3';

export interface PageVisit {
  id: number;
  url: string;
  domain: string;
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

export interface PageVisitSearchQuery {
  q?: string;
  tags?: string[];
  domain?: string;
  topic?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface PageVisitSearchResult extends PageVisit {
  score: number;
}

interface PageVisitRow {
  id: number;
  url: string;
  domain: string;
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

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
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

const FULL_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function normalizeDateBoundary(value: string, boundary: 'start' | 'end'): string {
  if (FULL_DATE_PATTERN.test(value)) {
    return boundary === 'start' ? `${value}T00:00:00.000Z` : `${value}T23:59:59.999Z`;
  }
  return value;
}

const FIELD_WEIGHTS: Array<{ field: (pageVisit: PageVisit) => string; weight: number }> = [
  { field: (p) => p.title ?? '', weight: 3 },
  { field: (p) => p.summary ?? '', weight: 2 },
  { field: (p) => p.keywords.join(' '), weight: 2 },
  { field: (p) => p.topics.join(' '), weight: 1 },
  { field: (p) => p.entities.join(' '), weight: 1 },
];

function scoreMatch(pageVisit: PageVisit, terms: string[]): number {
  let score = 0;
  for (const term of terms) {
    for (const { field, weight } of FIELD_WEIGHTS) {
      if (field(pageVisit).toLowerCase().includes(term)) {
        score += weight;
      }
    }
  }
  return score;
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

  search(query: PageVisitSearchQuery): PageVisitSearchResult[] {
    const conditions: string[] = [];
    const params: Record<string, string> = {};

    if (query.domain) {
      conditions.push('LOWER(domain) = LOWER(@domain)');
      params.domain = query.domain;
    }

    if (query.dateFrom) {
      conditions.push('created_at >= @dateFrom');
      params.dateFrom = normalizeDateBoundary(query.dateFrom, 'start');
    }

    if (query.dateTo) {
      conditions.push('created_at <= @dateTo');
      params.dateTo = normalizeDateBoundary(query.dateTo, 'end');
    }

    if (query.topic) {
      conditions.push('EXISTS (SELECT 1 FROM json_each(topics) WHERE LOWER(value) = LOWER(@topic))');
      params.topic = query.topic;
    }

    (query.tags ?? []).forEach((tag, index) => {
      const key = `tag${index}`;
      conditions.push(`EXISTS (SELECT 1 FROM json_each(keywords) WHERE LOWER(value) = LOWER(@${key}))`);
      params[key] = tag;
    });

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const stmt = this.db.prepare(`SELECT * FROM page_visits ${where}`);
    const rows = (conditions.length > 0 ? stmt.all(params) : stmt.all()) as PageVisitRow[];

    const terms = (query.q ?? '')
      .toLowerCase()
      .split(/\s+/)
      .map((term) => term.trim())
      .filter((term) => term.length > 0);

    const scored = rows.map((row) => {
      const pageVisit = rowToPageVisit(row);
      return { pageVisit, score: scoreMatch(pageVisit, terms) };
    });

    const matched = terms.length > 0 ? scored.filter((entry) => entry.score > 0) : scored;

    matched.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return b.pageVisit.createdAt.localeCompare(a.pageVisit.createdAt);
    });

    return matched.map(({ pageVisit, score }) => ({ ...pageVisit, score }));
  }
}
