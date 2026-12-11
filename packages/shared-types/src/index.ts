export const USER_ROLES = ['Admin', 'Manager', 'User'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  role: UserRole;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  role?: UserRole;
}

/**
 * Lightweight demo user object returned by the POC login endpoint.
 * NOTE: Intentionally simplified for POC demonstration only (no JWT/tokens).
 */
export interface DemoAuthUser {
  id: string;
  username: string;
  displayName: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: DemoAuthUser;
  authenticated: boolean;
  notice: string;
}

export interface HealthResponse {
  status: 'ok';
  service: string;
  timestamp: string;
  database: 'connected' | 'disconnected';
  pocNotice: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface AppNotification {
  severity: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

/**
 * Integration contract exposed by the Login Microfrontend Remote.
 */
export interface LoginRemoteProps {
  onLoginSuccess: (user: DemoAuthUser) => void;
  apiBaseUrl?: string;
}

/**
 * Integration contract exposed by the User Management Microfrontend Remote.
 */
export interface UserManagementRemoteProps {
  currentUser: DemoAuthUser;
  onNotify?: (notification: AppNotification) => void;
  onAuthReset?: () => void;
  apiBaseUrl?: string;
}
