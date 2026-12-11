import { Box, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { PocDisclaimerBanner } from '../components/PocDisclaimerBanner';
import { FederatedLoginRemote, FederatedUserManagementRemote } from '../federation/remotes';
import { LOGIN_REMOTE_URL, USER_MANAGEMENT_REMOTE_URL } from '../federation/remoteConfig';
import { API_BASE_URL } from '../services/healthApi';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';

function ArchitectureOverview() {
  const cards = [
    {
      title: 'Host Shell',
      port: '5173',
      role: 'Layout, routing, demo auth state, Module Federation consumer',
      url: 'http://localhost:5173',
    },
    {
      title: 'Login Remote',
      port: '5174',
      role: 'Federated module ./LoginApp with React Hook Form + Zod validation',
      url: LOGIN_REMOTE_URL,
    },
    {
      title: 'User Management Remote',
      port: '5175',
      role: 'Federated module ./UserManagementApp with full CRUD & search',
      url: USER_MANAGEMENT_REMOTE_URL,
    },
    {
      title: 'Common Express API',
      port: '3000',
      role: 'REST API + Prisma ORM + SQLite persistence',
      url: API_BASE_URL,
    },
  ];

  return (
    <Box>
      {/* <PocDisclaimerBanner /> */}
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Microfrontend Topology
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Runtime integration contract using Vite Module Federation (@module-federation/vite) with
        singleton React and Material UI dependencies.
      </Typography>
      <Grid container spacing={2.5}>
        {cards.map((item) => (
          <Grid size={{ xs: 12, sm: 6 }} key={item.title}>
            <Card variant="outlined" sx={{ borderRadius: 2.5, height: '100%' }}>
              <CardContent>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" fontWeight={700}>
                      {item.title}
                    </Typography>
                    <Chip label={`Port ${item.port}`} size="small" color="primary" />
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    {item.role}
                  </Typography>
                  <Typography variant="caption" color="primary">
                    {item.url}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export function AppRoutes() {
  const { isAuthenticated, user, login, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/users" replace />
          ) : (
            <FederatedLoginRemote
              apiBaseUrl={API_BASE_URL}
              onLoginSuccess={(demoUser) => {
                login(demoUser);
                navigate('/users', { replace: true });
              }}
            />
          )
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route
          path="/users"
          element={
            user ? (
              <Box>
                {/* <PocDisclaimerBanner /> */}
                <FederatedUserManagementRemote
                  currentUser={user}
                  apiBaseUrl={API_BASE_URL}
                  onAuthReset={logout}
                />
              </Box>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/architecture" element={<ArchitectureOverview />} />
      </Route>

      <Route path="*" element={<Navigate to={isAuthenticated ? '/users' : '/login'} replace />} />
    </Routes>
  );
}
