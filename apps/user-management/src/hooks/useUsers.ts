import { useCallback, useEffect, useRef, useState } from 'react';
import { appEventBus } from '@mf-poc/event-bus';
import { getApiErrorMessage } from '@mf-poc/shared-utils';
import { createUser, deleteUser, fetchUsers, updateUser } from '../services/usersApi';
import type { AppNotification, CreateUserInput, UpdateUserInput, UserRecord } from '../types';

interface UseUsersOptions {
  apiBaseUrl?: string;
  onNotify?: (notification: AppNotification) => void;
}

export function useUsers({ apiBaseUrl, onNotify }: UseUsersOptions) {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [localNotification, setLocalNotification] = useState<AppNotification | null>(null);
  const searchRef = useRef(searchQuery);
  searchRef.current = searchQuery;

  const notify = useCallback(
    (notification: AppNotification) => {
      appEventBus.emit('app:notify', notification);
      if (onNotify) {
        onNotify(notification);
      } else {
        setLocalNotification(notification);
      }
    },
    [onNotify],
  );

  const loadUsers = useCallback(
    async (query: string) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const data = await fetchUsers(query, apiBaseUrl);
        setUsers(data);
      } catch (error) {
        setErrorMessage(getApiErrorMessage(error, 'Failed to load users from API.'));
      } finally {
        setIsLoading(false);
      }
    },
    [apiBaseUrl],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadUsers(searchQuery);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchQuery, loadUsers]);

  const addUser = async (payload: CreateUserInput): Promise<UserRecord> => {
    setIsMutating(true);
    try {
      const created = await createUser(payload, apiBaseUrl);
      appEventBus.emit('users:mutated', { action: 'create', userId: created.id });
      notify({ severity: 'success', message: `User "${created.name}" created successfully.` });
      await loadUsers(searchRef.current);
      return created;
    } finally {
      setIsMutating(false);
    }
  };

  const editUser = async (id: number, payload: UpdateUserInput): Promise<UserRecord> => {
    setIsMutating(true);
    try {
      const updated = await updateUser(id, payload, apiBaseUrl);
      appEventBus.emit('users:mutated', { action: 'update', userId: updated.id });
      notify({ severity: 'success', message: `User "${updated.name}" updated successfully.` });
      await loadUsers(searchRef.current);
      return updated;
    } finally {
      setIsMutating(false);
    }
  };

  const removeUser = async (user: UserRecord): Promise<void> => {
    setIsMutating(true);
    try {
      await deleteUser(user.id, apiBaseUrl);
      appEventBus.emit('users:mutated', { action: 'delete', userId: user.id });
      notify({ severity: 'success', message: `User "${user.name}" deleted successfully.` });
      await loadUsers(searchRef.current);
    } catch (error) {
      const msg = getApiErrorMessage(error, `Failed to delete "${user.name}".`);
      notify({ severity: 'error', message: msg });
      throw error;
    } finally {
      setIsMutating(false);
    }
  };

  return {
    users,
    searchQuery,
    setSearchQuery,
    isLoading,
    isMutating,
    errorMessage,
    clearError: () => setErrorMessage(null),
    refresh: () => loadUsers(searchRef.current),
    addUser,
    editUser,
    removeUser,
    localNotification,
    clearLocalNotification: () => setLocalNotification(null),
  };
}
