import { describe, it, expect } from 'vitest';
import request from 'node:http';
import { createApp } from './app.js';

function listen(app: ReturnType<typeof createApp>) {
  return new Promise<{ port: number; close: () => void }>((resolve) => {
    const server = app.listen(0, () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      resolve({ port, close: () => server.close() });
    });
  });
}

describe('createApp', () => {
  it('responds to GET /health with ok status', async () => {
    const app = createApp();
    const { port, close } = await listen(app);
    try {
      const body = await new Promise<string>((resolve, reject) => {
        request.get(`http://127.0.0.1:${port}/health`, (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => resolve(data));
          res.on('error', reject);
        });
      });
      expect(JSON.parse(body)).toEqual({ status: 'ok' });
    } finally {
      close();
    }
  });
});
