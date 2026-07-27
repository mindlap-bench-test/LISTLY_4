import express, { type Express } from 'express';
import type { PageVisitRepository } from './models/pageVisit.js';
import { createPageVisitsRouter } from './routes/pageVisits.js';
import { createSearchRouter } from './routes/search.js';

const EMPTY_STATE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Website Memory</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font-family: system-ui, sans-serif; margin: 0; padding: 4rem 2rem; background: #0b0d12; color: #e8eaed; }
      main { max-width: 32rem; margin: 0 auto; text-align: center; }
      h1 { font-size: 1.5rem; margin-bottom: 0.5rem; }
      p { color: #9aa0a6; }
    </style>
  </head>
  <body>
    <main>
      <h1>Website Memory</h1>
      <p>No pages tracked yet. Browse the web and your history will show up here.</p>
    </main>
  </body>
</html>`;

export function createApp(repository: PageVisitRepository): Express {
  const app = express();
  app.use(express.json());

  app.get('/', (_req, res) => {
    res.type('html').send(EMPTY_STATE_HTML);
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/page-visits', createPageVisitsRouter(repository));
  app.use('/api/search', createSearchRouter(repository));

  return app;
}
