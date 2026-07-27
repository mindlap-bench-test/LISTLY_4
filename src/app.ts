import express, { Express } from "express";
import type { PageVisitRepository } from "./db/pageVisits";

export function createApp(repository: PageVisitRepository): Express {
  const app = express();
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.json({
      app: "Website Memory",
      status: "ready",
      pageCount: repository.count(),
    });
  });

  app.post("/api/page-visits", (req, res) => {
    const { url } = req.body ?? {};
    if (!url || typeof url !== "string") {
      res.status(400).json({ error: "url is required" });
      return;
    }

    const pageVisit = repository.create(req.body);
    res.status(201).json(pageVisit);
  });

  app.get("/api/page-visits/:id", (req, res) => {
    const id = Number(req.params.id);
    const pageVisit = repository.getById(id);
    if (!pageVisit) {
      res.status(404).json({ error: "page visit not found" });
      return;
    }
    res.json(pageVisit);
  });

  return app;
}
