import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../auth/AuthContext';
import { useAuth } from '../auth/useAuth';
import { RemoteErrorBoundary } from '../components/RemoteErrorBoundary';
import { ProtectedRoute } from '../routes/ProtectedRoute';

function AuthHarness() {
  const { isAuthenticated, user, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-state">{isAuthenticated ? user?.username : 'anonymous'}</span>
      <button
        onClick={() =>
          login({ id: 'demo-1', username: 'admin', displayName: 'Demo Admin', role: 'Admin' })
        }
      >
        Trigger Login
      </button>
      <button onClick={logout}>Trigger Logout</button>
    </div>
  );
}

describe('Host Shell Auth, Routing, and Remote Fallback', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('redirects unauthenticated visitors from protected /users route to /login', () => {
    render(
      <MemoryRouter initialEntries={['/users']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/users" element={<div>Protected Users Screen</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Protected Users Screen')).not.toBeInTheDocument();
  });

  it('persists demo auth session and clears it on logout', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <AuthHarness />
      </AuthProvider>,
    );

    expect(screen.getByTestId('auth-state')).toHaveTextContent('anonymous');

    await user.click(screen.getByRole('button', { name: /trigger login/i }));
    expect(screen.getByTestId('auth-state')).toHaveTextContent('admin');
    expect(sessionStorage.getItem('mf_poc_demo_auth_user')).toContain('admin');

    await user.click(screen.getByRole('button', { name: /trigger logout/i }));
    expect(screen.getByTestId('auth-state')).toHaveTextContent('anonymous');
    expect(sessionStorage.getItem('mf_poc_demo_auth_user')).toBeNull();
  });

  it('renders fallback UI when a Module Federation remote fails to load', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function BrokenRemote(): never {
      throw new Error('Failed to fetch remoteEntry.js');
    }

    render(
      <RemoteErrorBoundary
        remoteName="Login Remote"
        remoteUrl="http://localhost:5174/remoteEntry.js"
      >
        <BrokenRemote />
      </RemoteErrorBoundary>,
    );

    expect(screen.getByText(/unable to load login remote/i)).toBeInTheDocument();
    expect(screen.getByText(/failed to fetch remoteentry\.js/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry remote load/i })).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});
