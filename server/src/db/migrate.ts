import fs from 'node:fs';
import path from 'node:path';
import type Database from 'better-sqlite3';

const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

export function runMigrations(db: Database.Database): void {
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
  db.exec(schema);
}
