import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { UserManagementPage } from './pages/UserManagementPage';
import type { UserManagementRemoteProps } from './types';

const standaloneTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1e40af' },
    secondary: { main: '#0f766e' },
    background: { default: '#f8fafc' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

export function UserManagementApp(props: Partial<UserManagementRemoteProps>) {
  if (!props.currentUser) {
    return (
      <ThemeProvider theme={standaloneTheme}>
        <CssBaseline />
        <UserManagementPage {...props} />
      </ThemeProvider>
    );
  }

  return <UserManagementPage {...props} />;
}

export default UserManagementApp;
