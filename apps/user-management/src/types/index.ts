export type {
  ApiSuccessResponse,
  AppNotification,
  CreateUserInput,
  DemoAuthUser,
  UpdateUserInput,
  UserManagementRemoteProps,
  UserRecord,
  UserRole,
} from '@mf-poc/shared-types';
export { USER_ROLES } from '@mf-poc/shared-types';

export interface UserFormValues {
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'User';
}
