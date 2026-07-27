import { createApp } from './app';
import { db } from './db/connection';
import { runMigrations } from './db/migrate';

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

runMigrations(db);

const app = createApp();

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
