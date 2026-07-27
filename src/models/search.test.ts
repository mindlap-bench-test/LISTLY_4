import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openDatabase } from '../db/index.js';
import { PageVisitRepository } from './pageVisit.js';

function seed(repository: PageVisitRepository): void {
  repository.create({
    url: 'https://developer.example.com/oauth-guide',
    title: 'OAuth Guide',
    summary: 'An overview of OAuth 2.0 flows.',
    keywords: ['oauth', 'auth'],
    topics: ['security'],
    entities: ['OAuth'],
  });
  repository.create({
    url: 'https://blog.example.com/cooking-pasta',
    title: 'How to cook pasta',
    summary: 'A simple guide to boiling pasta perfectly.',
    keywords: ['pasta', 'cooking'],
    topics: ['food'],
  });
  repository.create({
    url: 'https://developer.example.com/jwt-vs-oauth',
    title: 'JWT vs OAuth',
    summary: 'Comparing JWTs and OAuth tokens for authentication.',
    keywords: ['jwt', 'oauth'],
    topics: ['security'],
  });
}

test('search matches natural language queries across title, summary, and keywords', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  seed(repository);

  const results = repository.search({ q: 'oauth' });

  assert.equal(results.length, 2);
  assert.ok(results.every((r) => r.title?.toLowerCase().includes('oauth')));
});

test('search ranks stronger matches above weaker ones', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  seed(repository);

  const results = repository.search({ q: 'oauth' });

  assert.equal(results[0].title, 'OAuth Guide');
  assert.ok(results[0].score >= results[1].score);
});

test('search returns nothing when no field matches the query', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  seed(repository);

  const results = repository.search({ q: 'nonexistentterm' });

  assert.equal(results.length, 0);
});

test('search filters by domain', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  seed(repository);

  const results = repository.search({ domain: 'developer.example.com' });

  assert.equal(results.length, 2);
  assert.ok(results.every((r) => r.domain === 'developer.example.com'));
});

test('search filters by topic', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  seed(repository);

  const results = repository.search({ topic: 'food' });

  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'How to cook pasta');
});

test('search filters by tag', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  seed(repository);

  const results = repository.search({ tags: ['jwt'] });

  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'JWT vs OAuth');
});

test('search filters by date range', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  seed(repository);

  const all = repository.search({});
  const today = all[0].createdAt.slice(0, 10);

  const inRange = repository.search({ dateFrom: today, dateTo: today });
  assert.equal(inRange.length, 3);

  const outOfRange = repository.search({ dateFrom: '2000-01-01', dateTo: '2000-01-02' });
  assert.equal(outOfRange.length, 0);
});

test('search with no criteria returns all records', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  seed(repository);

  const results = repository.search({});
  assert.equal(results.length, 3);
});

test('search combines filters and a query with AND semantics', () => {
  const db = openDatabase(':memory:');
  const repository = new PageVisitRepository(db);
  seed(repository);

  const results = repository.search({ q: 'oauth', domain: 'blog.example.com' });
  assert.equal(results.length, 0);
});
