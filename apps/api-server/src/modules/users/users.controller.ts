import type { Request, Response } from 'express';
import type { ApiSuccessResponse, UserRecord } from '@mf-poc/shared-types';
import { createUser, deleteUser, getUserById, listUsers, updateUser } from './users.service.js';
import type { CreateUserBody, UpdateUserBody } from './users.schema.js';

export async function listUsersController(
  req: Request,
  res: Response<ApiSuccessResponse<UserRecord[]>>,
): Promise<void> {
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const users = await listUsers(search);
  res.status(200).json({
    success: true,
    data: users,
  });
}

export async function getUserByIdController(
  req: Request<{ id: string }>,
  res: Response<ApiSuccessResponse<UserRecord>>,
): Promise<void> {
  const user = await getUserById(Number(req.params.id));
  res.status(200).json({
    success: true,
    data: user,
  });
}

export async function createUserController(
  req: Request<unknown, unknown, CreateUserBody>,
  res: Response<ApiSuccessResponse<UserRecord>>,
): Promise<void> {
  const user = await createUser(req.body);
  res.status(201).json({
    success: true,
    data: user,
    message: 'User created successfully',
  });
}

export async function updateUserController(
  req: Request<{ id: string }, unknown, UpdateUserBody>,
  res: Response<ApiSuccessResponse<UserRecord>>,
): Promise<void> {
  const user = await updateUser(Number(req.params.id), req.body);
  res.status(200).json({
    success: true,
    data: user,
    message: 'User updated successfully',
  });
}

export async function deleteUserController(
  req: Request<{ id: string }>,
  res: Response<ApiSuccessResponse<UserRecord>>,
): Promise<void> {
  const user = await deleteUser(Number(req.params.id));
  res.status(200).json({
    success: true,
    data: user,
    message: 'User deleted successfully',
  });
}
