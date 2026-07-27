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
    const created = await createRes.json();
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

async function createPageVisit(baseUrl: string, body: Record<string, unknown>) {
  const res = await fetch(`${baseUrl}/api/page-visits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

test('search finds pages by natural language query', async () => {
  await withServer(async (baseUrl) => {
    await createPageVisit(baseUrl, {
      url: 'https://example.com/oauth-guide',
      title: 'OAuth Guide',
      summary: 'An overview of OAuth 2.0 flows.',
      keywords: ['oauth'],
    });
    await createPageVisit(baseUrl, {
      url: 'https://example.com/pasta-recipe',
      title: 'Pasta Recipe',
      summary: 'How to make carbonara.',
    });

    const res = await fetch(`${baseUrl}/api/page-visits?q=OAuth`);
    assert.equal(res.status, 200);
    const results = await res.json();
    assert.equal(results.length, 1);
    assert.equal(results[0].title, 'OAuth Guide');
  });
});

test('search filters by domain, topic, and tags query params', async () => {
  await withServer(async (baseUrl) => {
    await createPageVisit(baseUrl, {
      url: 'https://docs.example.com/oauth',
      title: 'OAuth Docs',
      topics: ['security'],
      keywords: ['oauth'],
    });
    await createPageVisit(baseUrl, {
      url: 'https://blog.example.com/oauth',
      title: 'OAuth Blog Post',
      topics: ['security'],
      keywords: ['oauth'],
    });

    const byDomain = await fetch(`${baseUrl}/api/page-visits?domain=docs.example.com`);
    assert.deepEqual((await byDomain.json()).map((p: { title: string }) => p.title), ['OAuth Docs']);

    const byTopic = await fetch(`${baseUrl}/api/page-visits?topic=security`);
    assert.equal((await byTopic.json()).length, 2);

    const byTag = await fetch(`${baseUrl}/api/page-visits?tags=oauth`);
    assert.equal((await byTag.json()).length, 2);
  });
});

test('search filters by date range', async () => {
  await withServer(async (baseUrl) => {
    const created = await createPageVisit(baseUrl, { url: 'https://example.com/page' });
    const today = created.createdAt.slice(0, 10);

    const inRange = await fetch(`${baseUrl}/api/page-visits?dateFrom=${today}&dateTo=${today}`);
    assert.equal((await inRange.json()).length, 1);

    const outOfRange = await fetch(`${baseUrl}/api/page-visits?dateFrom=2999-01-01`);
    assert.equal((await outOfRange.json()).length, 0);
  });
});
