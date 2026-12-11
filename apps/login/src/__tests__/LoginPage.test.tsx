import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from '../pages/LoginPage';
import * as authApi from '../services/authApi';

vi.mock('../services/authApi');

describe('LoginPage Remote', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates required fields and toggles password visibility', async () => {
    const user = userEvent.setup();
    render(<LoginPage onLoginSuccess={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/username is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');
  });

  it('calls onLoginSuccess when credentials are valid', async () => {
    const user = userEvent.setup();
    const onLoginSuccess = vi.fn();
    vi.mocked(authApi.loginWithCredentials).mockResolvedValue({
      authenticated: true,
      notice: 'POC demo login',
      user: {
        id: 'demo-1',
        username: 'admin',
        displayName: 'Demo Admin',
        role: 'Admin',
      },
    });

    render(<LoginPage onLoginSuccess={onLoginSuccess} />);

    await user.type(screen.getByLabelText(/username/i), 'admin');
    await user.type(screen.getByLabelText(/^password$/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(onLoginSuccess).toHaveBeenCalledWith({
        id: 'demo-1',
        username: 'admin',
        displayName: 'Demo Admin',
        role: 'Admin',
      });
    });
  });

  it('displays error message when login fails', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.loginWithCredentials).mockRejectedValue({
      response: {
        data: {
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid username or password.' },
        },
      },
    });

    render(<LoginPage onLoginSuccess={vi.fn()} />);

    await user.type(screen.getByLabelText(/username/i), 'admin');
    await user.type(screen.getByLabelText(/^password$/i), 'badpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/invalid username or password/i)).toBeInTheDocument();
  });
});
