import cors from 'cors';
import express from 'express';

/**
 * Creates the Express application shell.
 * Feature routes and error middleware will be added in subsequent TDD milestones.
 */
export function createApp(): express.Express {
  const app = express();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    }),
  );
  app.use(express.json());

  return app;
}
