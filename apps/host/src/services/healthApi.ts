import axios from 'axios';
import type { ApiSuccessResponse, HealthResponse } from '@mf-poc/shared-types';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export async function fetchApiHealth(): Promise<HealthResponse> {
  const response = await axios.get<ApiSuccessResponse<HealthResponse>>(
    `${API_BASE_URL}/api/health`,
    { timeout: 5000 },
  );
  return response.data.data;
}
