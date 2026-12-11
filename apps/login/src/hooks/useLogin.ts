import { useState } from 'react';
import { appEventBus } from '@mf-poc/event-bus';
import { getApiErrorMessage } from '@mf-poc/shared-utils';
import { loginWithCredentials } from '../services/authApi';
import type { DemoAuthUser, LoginFormValues } from '../types';

interface UseLoginOptions {
  onLoginSuccess?: (user: DemoAuthUser) => void;
  apiBaseUrl?: string;
}

export function useLogin({ onLoginSuccess, apiBaseUrl }: UseLoginOptions) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<DemoAuthUser | null>(null);

  const submitLogin = async (values: LoginFormValues): Promise<void> => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await loginWithCredentials(values, apiBaseUrl);
      setLoggedInUser(result.user);
      appEventBus.emit('auth:login-success', result.user);
      onLoginSuccess?.(result.user);
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, 'Unable to sign in. Please verify your credentials.'),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => setErrorMessage(null);

  return {
    isLoading,
    errorMessage,
    loggedInUser,
    submitLogin,
    clearError,
  };
}
