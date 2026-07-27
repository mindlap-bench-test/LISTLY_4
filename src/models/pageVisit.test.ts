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

test('derives a normalized domain from the url', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);

  const created = repository.create({ url: 'https://WWW.Example.com/path?query=1' });

  assert.equal(created.domain, 'example.com');
});
