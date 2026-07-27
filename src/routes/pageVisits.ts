import { Router } from 'express';
import type { PageVisitRepository } from '../models/pageVisit.js';

export function createPageVisitsRouter(repository: PageVisitRepository): Router {
  const router = Router();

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
