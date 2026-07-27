import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AddressInfo } from 'node:net';
import { createApp } from './app.js';
import { openDatabase } from './db/index.js';
import { PageVisitRepository } from './models/pageVisit.js';

async function withServer(fn: (baseUrl: string) => Promise<void>): Promise<void> {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  const app = createApp(repository);
  const server = app.listen(0);

  await new Promise<void>((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test('boots and serves an empty-state shell', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.match(await res.text(), /No pages tracked yet/);
  });
});

test('stores and retrieves a page visit record over the API', async () => {
  await withServer(async (baseUrl) => {
    const createRes = await fetch(`${baseUrl}/api/page-visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://example.com/jwt-refresh', title: 'JWT Refresh Tokens' }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as { id: number; url: string };
    assert.equal(created.url, 'https://example.com/jwt-refresh');

    const getRes = await fetch(`${baseUrl}/api/page-visits/${created.id}`);
    assert.equal(getRes.status, 200);
    assert.deepEqual(await getRes.json(), created);
  });
});

test('rejects creating a page visit without a url', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/page-visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 400);
  });
});

test('returns 404 for a missing page visit', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/page-visits/999999`);
    assert.equal(res.status, 404);
  });
});

test('searches page visits via the API with a natural language query', async () => {
  await withServer(async (baseUrl) => {
    await fetch(`${baseUrl}/api/page-visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: 'https://developer.example.com/oauth-guide',
        title: 'OAuth Guide',
        summary: 'An overview of OAuth 2.0 flows.',
        keywords: ['oauth'],
        topics: ['security'],
      }),
    });
    await fetch(`${baseUrl}/api/page-visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: 'https://blog.example.com/cooking-pasta',
        title: 'How to cook pasta',
        summary: 'A simple guide to boiling pasta.',
        keywords: ['pasta'],
        topics: ['food'],
      }),
    });

    const res = await fetch(`${baseUrl}/api/search?q=oauth`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { count: number; results: Array<{ title: string }> };
    assert.equal(body.count, 1);
    assert.equal(body.results[0].title, 'OAuth Guide');
  });
});

test('searches page visits via the API with a domain filter', async () => {
  await withServer(async (baseUrl) => {
    await fetch(`${baseUrl}/api/page-visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://blog.example.com/cooking-pasta', title: 'How to cook pasta' }),
    });
    await fetch(`${baseUrl}/api/page-visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://developer.example.com/oauth-guide', title: 'OAuth Guide' }),
    });

    const res = await fetch(`${baseUrl}/api/search?domain=blog.example.com`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { count: number };
    assert.equal(body.count, 1);
  });
});

test('rejects a search request with an invalid date filter', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/search?dateFrom=not-a-date`);
    assert.equal(res.status, 400);
  });
});
