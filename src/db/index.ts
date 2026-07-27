import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { SCHEMA_SQL } from './schema.js';

export function openDatabase(filePath: string): Database.Database {
  if (filePath !== ':memory:') {
    mkdirSync(dirname(filePath), { recursive: true });
  }

  const db = new Database(filePath);

  if (filePath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }

  db.exec(SCHEMA_SQL);

  return db;
}
