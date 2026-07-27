import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

export function createConnection(dbPath: string): Database.Database {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  return db;
}

const DEFAULT_DB_PATH = process.env.DATABASE_PATH
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : path.join(__dirname, '../../data/workflow-builder.db');

export const db = createConnection(DEFAULT_DB_PATH);
