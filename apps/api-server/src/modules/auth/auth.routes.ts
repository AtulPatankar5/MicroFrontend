import { Router } from 'express';
import { validateRequest } from '../../middleware/validateRequest.js';
import { loginController } from './auth.controller.js';
import { loginBodySchema } from './auth.schema.js';

export const authRouter = Router();

authRouter.post('/login', validateRequest({ body: loginBodySchema }), loginController);
