import axios from 'axios';
import type { ApiSuccessResponse, CreateUserInput, UpdateUserInput, UserRecord } from '../types';

const DEFAULT_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export async function fetchUsers(
  search?: string,
  apiBaseUrl = DEFAULT_API_BASE_URL,
): Promise<UserRecord[]> {
  const response = await axios.get<ApiSuccessResponse<UserRecord[]>>(`${apiBaseUrl}/api/users`, {
    params: search?.trim() ? { search: search.trim() } : undefined,
    timeout: 10000,
  });
  return response.data.data;
}

export async function createUser(
  payload: CreateUserInput,
  apiBaseUrl = DEFAULT_API_BASE_URL,
): Promise<UserRecord> {
  const response = await axios.post<ApiSuccessResponse<UserRecord>>(
    `${apiBaseUrl}/api/users`,
    payload,
    { timeout: 10000 },
  );
  return response.data.data;
}

export async function updateUser(
  id: number,
  payload: UpdateUserInput,
  apiBaseUrl = DEFAULT_API_BASE_URL,
): Promise<UserRecord> {
  const response = await axios.put<ApiSuccessResponse<UserRecord>>(
    `${apiBaseUrl}/api/users/${id}`,
    payload,
    { timeout: 10000 },
  );
  return response.data.data;
}

export async function deleteUser(
  id: number,
  apiBaseUrl = DEFAULT_API_BASE_URL,
): Promise<UserRecord> {
  const response = await axios.delete<ApiSuccessResponse<UserRecord>>(
    `${apiBaseUrl}/api/users/${id}`,
    { timeout: 10000 },
  );
  return response.data.data;
}
