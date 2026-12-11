import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {
  Alert,
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { LoginForm } from '../components/LoginForm';
import { useLogin } from '../hooks/useLogin';
import type { LoginRemoteProps } from '../types';

export function LoginPage({ onLoginSuccess, apiBaseUrl }: Partial<LoginRemoteProps>) {
  const { isLoading, errorMessage, loggedInUser, submitLogin, clearError } = useLogin({
    onLoginSuccess,
    apiBaseUrl,
  });

  const isStandalone = !onLoginSuccess;

  return (
    <Box
      sx={{
        minHeight: isStandalone ? '100vh' : 'calc(100vh - 140px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 4,
      }}
    >
      <Card
        elevation={3}
        sx={{
          width: '100%',
          maxWidth: 440,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={3}>
            <Stack alignItems="center" spacing={1.25} textAlign="center">
              <Avatar
                sx={{
                  bgcolor: 'primary.main',
                  width: 52,
                  height: 52,
                }}
              >
                <AdminPanelSettingsIcon fontSize="medium" />
              </Avatar>
              <Chip
                label="Login Microfrontend Remote"
                size="small"
                color="primary"
                variant="outlined"
              />
              <Typography variant="h5" fontWeight={700}>
                Welcome Back
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Sign in to access the User Management workspace
              </Typography>
            </Stack>

            {isStandalone && loggedInUser && (
              <Alert severity="success">
                Signed in as <strong>{loggedInUser.displayName}</strong> ({loggedInUser.username})
                in standalone remote mode. Open the Host app on port 5173 for full shell routing.
              </Alert>
            )}

            <LoginForm
              onSubmit={submitLogin}
              isLoading={isLoading}
              errorMessage={errorMessage}
              onClearError={clearError}
            />

            <Divider />

            <Alert severity="info" icon={<InfoOutlinedIcon fontSize="small" />} sx={{ py: 0.75 }}>
              <Typography variant="caption" display="block" fontWeight={600}>
                POC Demo Credentials (Not for production)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Username: <strong>admin</strong> &nbsp;|&nbsp; Password: <strong>admin123</strong>
              </Typography>
            </Alert>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
