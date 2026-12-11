import type { CreateUserInput, UpdateUserInput, UserRecord, UserRole } from '@mf-poc/shared-types';
import { prisma } from '../../database/prisma.js';
import { AppError } from '../../middleware/errorHandler.js';

function mapUserRecord(user: {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}): UserRecord {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export async function listUsers(search?: string): Promise<UserRecord[]> {
  const users = await prisma.user.findMany({
    orderBy: { id: 'asc' },
  });

  const normalizedSearch = search?.trim().toLowerCase();
  const filtered = normalizedSearch
    ? users.filter(
        (user) =>
          user.name.toLowerCase().includes(normalizedSearch) ||
          user.email.toLowerCase().includes(normalizedSearch) ||
          user.role.toLowerCase().includes(normalizedSearch),
      )
    : users;

  return filtered.map(mapUserRecord);
}

export async function getUserById(id: number): Promise<UserRecord> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', `User with ID ${id} was not found.`);
  }
  return mapUserRecord(user);
}

export async function createUser(input: CreateUserInput): Promise<UserRecord> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'EMAIL_ALREADY_EXISTS', `Email "${input.email}" is already in use.`);
  }

  const created = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      role: input.role,
    },
  });

  return mapUserRecord(created);
}

export async function updateUser(id: number, input: UpdateUserInput): Promise<UserRecord> {
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'USER_NOT_FOUND', `User with ID ${id} was not found.`);
  }

  if (input.email && input.email !== existing.email) {
    const emailOwner = await prisma.user.findUnique({ where: { email: input.email } });
    if (emailOwner) {
      throw new AppError(409, 'EMAIL_ALREADY_EXISTS', `Email "${input.email}" is already in use.`);
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.email !== undefined ? { email: input.email } : {}),
      ...(input.role !== undefined ? { role: input.role } : {}),
    },
  });

  return mapUserRecord(updated);
}

export async function deleteUser(id: number): Promise<UserRecord> {
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'USER_NOT_FOUND', `User with ID ${id} was not found.`);
  }

  const deleted = await prisma.user.delete({ where: { id } });
  return mapUserRecord(deleted);
}
