import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';

export function openDatabase(databaseFile: string): Database.Database {
  const dir = path.dirname(databaseFile);
  if (dir !== '.' && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const db = new Database(databaseFile);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}
