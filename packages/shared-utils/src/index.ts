import type { ApiErrorResponse, UserRole } from '@mf-poc/shared-types';

/**
 * Formats an ISO timestamp string into a concise human-readable local date.
 */
export function formatDate(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(parsed);
}

/**
 * Maps a user role to a consistent Material UI Chip color token.
 */
export function getRoleChipColor(role: UserRole): 'primary' | 'secondary' | 'default' {
  switch (role) {
    case 'Admin':
      return 'primary';
    case 'Manager':
      return 'secondary';
    case 'User':
    default:
      return 'default';
  }
}

/**
 * Extracts a safe, user-facing error message from an Axios or generic Error object.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = 'An unexpected error occurred. Please try again.',
): string {
  if (typeof error === 'object' && error !== null) {
    const maybeAxiosError = error as {
      response?: { data?: Partial<ApiErrorResponse> & { message?: string } };
      message?: string;
    };

    const apiMsg = maybeAxiosError.response?.data?.error?.message;
    if (typeof apiMsg === 'string' && apiMsg.trim().length > 0) {
      return apiMsg;
    }

    const directMsg = maybeAxiosError.response?.data?.message;
    if (typeof directMsg === 'string' && directMsg.trim().length > 0) {
      return directMsg;
    }

    if (typeof maybeAxiosError.message === 'string' && maybeAxiosError.message.trim().length > 0) {
      return maybeAxiosError.message;
    }
  }

  return fallback;
}
