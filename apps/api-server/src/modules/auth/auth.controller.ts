import type { Request, Response } from 'express';
import type { ApiSuccessResponse, LoginResponse } from '@mf-poc/shared-types';
import { loginDemoUser } from './auth.service.js';
import type { LoginBody } from './auth.schema.js';

export async function loginController(
  req: Request<unknown, unknown, LoginBody>,
  res: Response<ApiSuccessResponse<LoginResponse>>,
): Promise<void> {
  const result = await loginDemoUser(req.body);
  res.status(200).json({
    success: true,
    data: result,
    message: 'Login successful',
  });
}
