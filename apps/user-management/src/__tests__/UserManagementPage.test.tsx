import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserManagementPage } from '../pages/UserManagementPage';
import * as usersApi from '../services/usersApi';
import type { DemoAuthUser, UserRecord } from '../types';

vi.mock('../services/usersApi');
vi.mock('axios');

const demoUser: DemoAuthUser = {
  id: 'demo-1',
  username: 'admin',
  displayName: 'Demo Admin',
  role: 'Admin',
};

const mockUsers: UserRecord[] = [
  {
    id: 1,
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    role: 'Admin',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 2,
    name: 'Priya Patel',
    email: 'priya@example.com',
    role: 'Manager',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
];

describe('UserManagementPage Remote', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(usersApi.fetchUsers).mockResolvedValue(mockUsers);
  });

  it('loads users from API and supports searching', async () => {
    const user = userEvent.setup();
    render(<UserManagementPage currentUser={demoUser} />);

    expect(await screen.findByText('Rahul Sharma')).toBeInTheDocument();
    expect(screen.getByText('Priya Patel')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/search by name, email, or role/i);
    await user.type(searchInput, 'Priya');

    await waitFor(() => {
      expect(usersApi.fetchUsers).toHaveBeenCalledWith('Priya', undefined);
    });
  });

  it('creates a new user through the Add User dialog', async () => {
    const user = userEvent.setup();
    const onNotify = vi.fn();
    vi.mocked(usersApi.createUser).mockResolvedValue({
      id: 3,
      name: 'Ananya Rao',
      email: 'ananya@example.com',
      role: 'User',
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    });

    render(<UserManagementPage currentUser={demoUser} onNotify={onNotify} />);
    await screen.findByText('Rahul Sharma');

    await user.click(screen.getByRole('button', { name: /add user/i }));
    await user.type(screen.getByLabelText(/full name/i), 'Ananya Rao');
    await user.type(screen.getByLabelText(/email address/i), 'ananya@example.com');
    await user.click(screen.getByRole('button', { name: /create user/i }));

    await waitFor(() => {
      expect(usersApi.createUser).toHaveBeenCalledWith(
        { name: 'Ananya Rao', email: 'ananya@example.com', role: 'User' },
        undefined,
      );
      expect(onNotify).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success' }));
    });
  });

  it('requires confirmation before deleting a user', async () => {
    const user = userEvent.setup();
    const onNotify = vi.fn();
    vi.mocked(usersApi.deleteUser).mockResolvedValue(mockUsers[0]);

    render(<UserManagementPage currentUser={demoUser} onNotify={onNotify} />);
    await screen.findByText('Rahul Sharma');

    await user.click(screen.getByRole('button', { name: /delete rahul sharma/i }));
    expect(screen.getByText(/confirm deletion/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(usersApi.deleteUser).toHaveBeenCalledWith(1, undefined);
      expect(onNotify).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success' }));
    });
  });

  it('calls pd-dev POST endpoint and logs response to console on button click', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.mocked(axios.post).mockResolvedValue({
      status: 200,
      data: { ok: true, echoed: { account: '123', amount: 42 } },
    });

    render(<UserManagementPage currentUser={demoUser} />);
    await screen.findByText('Rahul Sharma');

    await user.click(screen.getByRole('button', { name: /call pd-dev post/i }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'https://protean-kube-pd-dev.fortytwo42.in/producer/internal/v1/post',
        { account: '123', amount: 42 },
        expect.objectContaining({
          headers: { 'Content-Type': 'application/json' },
        }),
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        '[POST https://protean-kube-pd-dev.fortytwo42.in/producer/internal/v1/post] Response:',
        expect.objectContaining({
          endpoint: 'POST https://protean-kube-pd-dev.fortytwo42.in/producer/internal/v1/post',
          status: 200,
          ok: true,
        }),
      );
    });

    consoleSpy.mockRestore();
  });
});
