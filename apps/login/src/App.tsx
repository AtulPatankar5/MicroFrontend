import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { LoginPage } from './pages/LoginPage';
import type { LoginRemoteProps } from './types';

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

export function LoginApp(props: Partial<LoginRemoteProps>) {
  // When loaded standalone (outside Host), provide a clean fallback MUI ThemeProvider.
  if (!props.onLoginSuccess) {
    return (
      <ThemeProvider theme={standaloneTheme}>
        <CssBaseline />
        <LoginPage {...props} />
      </ThemeProvider>
    );
  }

  return <LoginPage {...props} />;
}

export default LoginApp;
