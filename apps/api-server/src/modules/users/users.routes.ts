import { Router } from 'express';
import { validateRequest } from '../../middleware/validateRequest.js';
import {
  createUserController,
  deleteUserController,
  getUserByIdController,
  listUsersController,
  updateUserController,
} from './users.controller.js';
import { createUserBodySchema, updateUserBodySchema, userIdParamSchema } from './users.schema.js';

/**
 * NOTE: User management endpoints are intentionally open (unauthenticated)
 * for this Microfrontend Architecture POC demonstration.
 */
export const usersRouter = Router();

usersRouter.get('/', listUsersController);
usersRouter.get('/:id', validateRequest({ params: userIdParamSchema }), getUserByIdController);
usersRouter.post('/', validateRequest({ body: createUserBodySchema }), createUserController);
usersRouter.put(
  '/:id',
  validateRequest({ params: userIdParamSchema, body: updateUserBodySchema }),
  updateUserController,
);
usersRouter.delete('/:id', validateRequest({ params: userIdParamSchema }), deleteUserController);
