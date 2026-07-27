import { Router } from 'express';
import type { PageVisitRepository } from '../models/pageVisit.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?Z?)?$/;

function toOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  }
  const single = toOptionalString(value);
  return single ? [single] : [];
}

export function createSearchRouter(repository: PageVisitRepository): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const q = toOptionalString(req.query.q);
    const domain = toOptionalString(req.query.domain);
    const topic = toOptionalString(req.query.topic);
    const dateFrom = toOptionalString(req.query.dateFrom);
    const dateTo = toOptionalString(req.query.dateTo);
    const tags = toStringArray(req.query.tag);

    if (dateFrom && !DATE_PATTERN.test(dateFrom)) {
      res.status(400).json({ error: 'dateFrom must be an ISO 8601 date (YYYY-MM-DD) or datetime' });
      return;
    }

    if (dateTo && !DATE_PATTERN.test(dateTo)) {
      res.status(400).json({ error: 'dateTo must be an ISO 8601 date (YYYY-MM-DD) or datetime' });
      return;
    }

    const results = repository.search({ q, tags, domain, topic, dateFrom, dateTo });

    res.json({
      query: {
        q: q ?? null,
        tags,
        domain: domain ?? null,
        topic: topic ?? null,
        dateFrom: dateFrom ?? null,
        dateTo: dateTo ?? null,
      },
      count: results.length,
      results,
    });
  });

  return router;
}
