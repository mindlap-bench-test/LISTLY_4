import { afterEach, describe, expect, it } from 'vitest';
import Database from 'better-sqlite3';
import { runMigrations } from './migrate';

describe('runMigrations', () => {
  let db: Database.Database;

  afterEach(() => {
    db?.close();
  });

  it('creates the workflows, nodes, and executions tables', () => {
    db = new Database(':memory:');

    runMigrations(db);

    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all()
      .map((row) => (row as { name: string }).name);

    expect(tables).toEqual(['executions', 'nodes', 'workflows']);
  });

  it('is idempotent when run more than once', () => {
    db = new Database(':memory:');

    expect(() => {
      runMigrations(db);
      runMigrations(db);
    }).not.toThrow();
  });

  it('enforces the workflow foreign key on nodes', () => {
    db = new Database(':memory:');
    db.pragma('foreign_keys = ON');
    runMigrations(db);

    expect(() => {
      db.prepare(
        'INSERT INTO nodes (id, workflow_id, type, name) VALUES (?, ?, ?, ?)'
      ).run('node-1', 'missing-workflow', 'TRIGGER', 'Test Node');
    }).toThrow();
  });
});
