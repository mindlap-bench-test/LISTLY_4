import { createApp } from './app.js';
import { openDatabase } from './db/connection.js';
import { runMigrations } from './db/migrate.js';

const port = Number(process.env.PORT) || 4000;
const databaseFile = process.env.DATABASE_FILE || './data/workflow.sqlite';

const db = openDatabase(databaseFile);
runMigrations(db);

const app = createApp();
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
