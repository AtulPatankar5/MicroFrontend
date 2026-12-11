import { createApp } from './app.js';
import { env } from './config/env.js';
import { disconnectDatabase } from './database/prisma.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`[api-server] Running on http://localhost:${env.port}`);
  console.log(`[api-server] CORS allowed origins: ${env.corsOrigins.join(', ')}`);
  console.log('[api-server] POC notice: Auth & open user APIs are for demonstration only.');
});

async function shutdown(signal: string): Promise<void> {
  console.log(`[api-server] Received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});
process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
