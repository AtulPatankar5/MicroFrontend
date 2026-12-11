import type { LoginRequest, LoginResponse } from '@mf-poc/shared-types';
import { prisma } from '../../database/prisma.js';
import { AppError } from '../../middleware/errorHandler.js';

/**
 * POC-only login verification against the seeded DemoAccount table.
 * NOTE: Intentionally does NOT use bcrypt, JWT, or session tokens. Not suitable for production.
 */
export async function loginDemoUser(credentials: LoginRequest): Promise<LoginResponse> {
  const account = await prisma.demoAccount.findUnique({
    where: { username: credentials.username.trim() },
  });

  if (!account || account.password !== credentials.password) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid username or password.');
  }

  return {
    authenticated: true,
    notice: 'POC demo authentication succeeded (no JWT or production security applied).',
    user: {
      id: `demo-${account.id}`,
      username: account.username,
      displayName: account.displayName,
      role: account.role,
    },
  };
}
