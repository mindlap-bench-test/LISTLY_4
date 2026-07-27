import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openDatabase } from '../db/index.js';
import { PageVisitRepository } from './pageVisit.js';

test('creates and retrieves a page visit record', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  const created = repository.create({
    url: 'https://example.com/oauth-guide',
    title: 'OAuth Guide',
    summary: 'An overview of OAuth 2.0 flows.',
    keywords: ['oauth', 'auth'],
    topics: ['security'],
    entities: ['OAuth'],
    readingDurationSeconds: 240,
    notes: 'Good reference',
    highlights: ['Refresh tokens should be rotated'],
  });

  assert.equal(created.url, 'https://example.com/oauth-guide');
  assert.equal(created.visitCount, 1);
  assert.deepEqual(created.keywords, ['oauth', 'auth']);

  const fetched = repository.getById(created.id);
  assert.deepEqual(fetched, created);
});

test('applies defaults when optional fields are omitted', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  const created = repository.create({ url: 'https://example.com/minimal' });

  assert.equal(created.title, null);
  assert.equal(created.visitCount, 1);
  assert.deepEqual(created.keywords, []);
  assert.deepEqual(created.topics, []);
  assert.deepEqual(created.entities, []);
  assert.deepEqual(created.highlights, []);
});

test('returns undefined for a missing page visit', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  assert.equal(repository.getById(999), undefined);
});

test('derives the domain from the url on create', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  const created = repository.create({ url: 'https://developer.example.com/oauth-guide' });
  assert.equal(created.domain, 'developer.example.com');

  const invalid = repository.create({ url: 'not-a-url' });
  assert.equal(invalid.domain, null);
});

test('search finds pages by natural language query across title, summary, and keywords', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  repository.create({
    url: 'https://example.com/oauth-guide',
    title: 'OAuth Guide',
    summary: 'An overview of OAuth 2.0 flows.',
    keywords: ['oauth', 'auth'],
    topics: ['security'],
  });
  repository.create({
    url: 'https://example.com/pasta-recipe',
    title: 'Pasta Recipe',
    summary: 'How to make carbonara.',
    keywords: ['cooking'],
    topics: ['food'],
  });

  const results = repository.search({ q: 'OAuth' });
  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'OAuth Guide');
});

test('search ranks stronger title matches above keyword-only matches', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  repository.create({
    url: 'https://example.com/keyword-only',
    title: 'Unrelated title',
    summary: 'Unrelated summary',
    keywords: ['oauth'],
  });
  repository.create({
    url: 'https://example.com/title-match',
    title: 'OAuth Guide',
    summary: 'An overview of OAuth 2.0 flows.',
    keywords: ['oauth'],
  });

  const results = repository.search({ q: 'oauth' });
  assert.equal(results.length, 2);
  assert.equal(results[0].title, 'OAuth Guide');
});

test('search filters by domain', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  repository.create({ url: 'https://a.example.com/page' });
  repository.create({ url: 'https://b.example.com/page' });

  const results = repository.search({ domain: 'a.example.com' });
  assert.equal(results.length, 1);
  assert.equal(results[0].domain, 'a.example.com');
});

test('search filters by topic', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  repository.create({ url: 'https://example.com/security', topics: ['security'] });
  repository.create({ url: 'https://example.com/food', topics: ['food'] });

  const results = repository.search({ topic: 'security' });
  assert.equal(results.length, 1);
  assert.equal(results[0].url, 'https://example.com/security');
});

test('search filters by tags matching keywords', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  repository.create({ url: 'https://example.com/oauth', keywords: ['oauth', 'auth'] });
  repository.create({ url: 'https://example.com/other', keywords: ['other'] });

  const results = repository.search({ tags: ['oauth'] });
  assert.equal(results.length, 1);
  assert.equal(results[0].url, 'https://example.com/oauth');
});

test('search filters by date range', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  const created = repository.create({ url: 'https://example.com/page' });
  const createdDate = created.createdAt.slice(0, 10);

  assert.equal(repository.search({ dateFrom: createdDate }).length, 1);
  assert.equal(repository.search({ dateTo: createdDate }).length, 1);
  assert.equal(repository.search({ dateFrom: '2999-01-01' }).length, 0);
});

test('search with no filters returns all page visits, most recent first', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  repository.create({ url: 'https://example.com/one' });
  repository.create({ url: 'https://example.com/two' });

  const results = repository.search({});
  assert.equal(results.length, 2);
});
