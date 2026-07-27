import path from "node:path";
import { createConnection } from "./db/connection";
import { PageVisitRepository } from "./db/pageVisits";
import { createApp } from "./app";

const DB_PATH = process.env.DB_PATH ?? path.join(process.cwd(), "data", "website-memory.db");
const PORT = Number(process.env.PORT ?? 3000);

const db = createConnection(DB_PATH);
const repository = new PageVisitRepository(db);
const app = createApp(repository);

app.listen(PORT, () => {
  console.log(`Website Memory listening on port ${PORT}`);
});
