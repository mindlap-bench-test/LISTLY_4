import { Router } from 'express';
import type { PageVisitRepository, SearchPageVisitsQuery } from '../models/pageVisit.js';

function toSingleString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

export function createPageVisitsRouter(repository: PageVisitRepository): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const { q, tags, topic, domain, dateFrom, dateTo } = req.query;

    const searchQuery: SearchPageVisitsQuery = {
      q: toSingleString(q),
      tags: typeof tags === 'string'
        ? tags.split(',').map((tag) => tag.trim()).filter((tag) => tag.length > 0)
        : undefined,
      topic: toSingleString(topic),
      domain: toSingleString(domain),
      dateFrom: toSingleString(dateFrom),
      dateTo: toSingleString(dateTo),
    };

    const results = repository.search(searchQuery);
    res.json(results);
  });

  router.post('/', (req, res) => {
    const { url } = req.body ?? {};

    if (typeof url !== 'string' || url.trim().length === 0) {
      res.status(400).json({ error: 'url is required' });
      return;
    }

    const pageVisit = repository.create(req.body);
    res.status(201).json(pageVisit);
  });

  router.get('/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'id must be an integer' });
      return;
    }

    const pageVisit = repository.getById(id);

    if (!pageVisit) {
      res.status(404).json({ error: 'page visit not found' });
      return;
    }

    res.json(pageVisit);
  });

  return router;
}
