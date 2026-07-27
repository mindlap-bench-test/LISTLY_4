export interface PageVisit {
  id: number;
  url: string;
  title: string | null;
  summary: string | null;
  keywords: string[];
  topics: string[];
  entities: string[];
  readingDurationSeconds: number | null;
  visitCount: number;
  notes: string | null;
  highlights: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NewPageVisit {
  url: string;
  title?: string | null;
  summary?: string | null;
  keywords?: string[];
  topics?: string[];
  entities?: string[];
  readingDurationSeconds?: number | null;
  notes?: string | null;
  highlights?: string[];
}
