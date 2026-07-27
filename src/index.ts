import path from 'node:path';
import { createApp } from './app.js';
import { openDatabase } from './db/index.js';
import { PageVisitRepository } from './models/pageVisit.js';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const DATABASE_PATH = process.env.DATABASE_PATH ?? path.join(process.cwd(), 'data', 'website-memory.db');

const db = openDatabase(DATABASE_PATH);
const repository = new PageVisitRepository(db);
const app = createApp(repository);

app.listen(PORT, () => {
  console.log(`Website Memory listening on http://localhost:${PORT}`);
});
