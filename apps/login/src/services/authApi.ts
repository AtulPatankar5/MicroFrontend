import axios from 'axios';
import type { ApiSuccessResponse, LoginRequest, LoginResponse } from '../types';

const DEFAULT_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export async function loginWithCredentials(
  credentials: LoginRequest,
  apiBaseUrl = DEFAULT_API_BASE_URL,
): Promise<LoginResponse> {
  const response = await axios.post<ApiSuccessResponse<LoginResponse>>(
    `${apiBaseUrl}/api/auth/login`,
    credentials,
    {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    },
  );
  return response.data.data;
}
