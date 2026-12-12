import { Router } from 'express';
import type { Pool } from 'pg';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersRepository } from './users.repository.js';

export function createAuthRouter(pool: Pool): Router {
  const router = Router();
  const usersRepo = new UsersRepository(pool);
  const authService = new AuthService(usersRepo);
  const authController = new AuthController(authService);

  router.post('/register', authController.register);
  router.post('/login', authController.login);

  return router;
}
