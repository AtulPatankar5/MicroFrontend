import { z } from 'zod';
import { USER_ROLES } from '@mf-poc/shared-types';

export const userIdParamSchema = z.object({
  id: z.coerce.number().int().positive('User ID must be a positive integer'),
});

export const createUserBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be at most 80 characters'),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  role: z.enum(USER_ROLES, {
    errorMap: () => ({ message: 'Role must be Admin, Manager, or User' }),
  }),
});

export const updateUserBodySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(80, 'Name must be at most 80 characters')
      .optional(),
    email: z.string().trim().email('Please provide a valid email address').toLowerCase().optional(),
    role: z
      .enum(USER_ROLES, {
        errorMap: () => ({ message: 'Role must be Admin, Manager, or User' }),
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field (name, email, or role) must be provided for update',
  });

export type CreateUserBody = z.infer<typeof createUserBodySchema>;
export type UpdateUserBody = z.infer<typeof updateUserBodySchema>;
