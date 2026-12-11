import cors from 'cors';
import express, { type Express } from 'express';
import type { ApiSuccessResponse, HealthResponse } from '@mf-poc/shared-types';
import { env } from './config/env.js';
import { checkDatabaseConnection } from './database/prisma.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { usersRouter } from './modules/users/users.routes.js';

export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: false,
    }),
  );

  app.use(express.json());

  if (env.nodeEnv !== 'test') {
    app.use(requestLogger);
  }

  app.get('/api/health', async (_req, res) => {
    const dbConnected = await checkDatabaseConnection();
    const payload: ApiSuccessResponse<HealthResponse> = {
      success: true,
      data: {
        status: 'ok',
        service: 'microfrontend-poc-api-server',
        timestamp: new Date().toISOString(),
        database: dbConnected ? 'connected' : 'disconnected',
        pocNotice: 'Demo POC backend only — authentication and open user APIs are simplified.',
      },
    };
    res.status(dbConnected ? 200 : 503).json(payload);
  });

  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
