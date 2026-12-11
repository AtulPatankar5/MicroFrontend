import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import GroupIcon from '@mui/icons-material/Group';
import HubIcon from '@mui/icons-material/Hub';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { appEventBus } from '@mf-poc/event-bus';
import type { AppNotification } from '@mf-poc/shared-types';
import { useAuth } from '../auth/useAuth';
import { fetchApiHealth } from '../services/healthApi';

const DRAWER_WIDTH = 240;

interface AppShellLayoutProps {
  children: ReactNode;
}

export function AppShellLayout({ children }: AppShellLayoutProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null);
  const [notification, setNotification] = useState<AppNotification | null>(null);

  useEffect(() => {
    let active = true;
    const checkHealth = async () => {
      try {
        const health = await fetchApiHealth();
        if (active) {
          setApiHealthy(health.database === 'connected');
        }
      } catch {
        if (active) {
          setApiHealthy(false);
        }
      }
    };
    void checkHealth();

    const unsubscribe = appEventBus.on('app:notify', (payload) => {
      setNotification(payload);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleLogout = () => {
    logout();
    setNotification({ severity: 'info', message: 'Signed out of demo session.' });
    navigate('/login', { replace: true });
  };

  const navItems = [
    { label: 'User Management', path: '/users', icon: <GroupIcon /> },
    { label: 'MFE Topology', path: '/architecture', icon: <AccountTreeIcon /> },
  ];

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ px: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <HubIcon color="primary" />
          <Typography variant="subtitle1" fontWeight={700}>
            MFE Navigation
          </Typography>
        </Stack>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={location.pathname === item.path}
            onClick={() => {
              navigate(item.path);
              setMobileOpen(false);
            }}
            sx={{ borderRadius: 1.5, mb: 0.5 }}
          >
            <ListItemIcon sx={{ minWidth: 38 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary" display="block">
          Host Shell: :5173
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          Login Remote: :5174
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          Users Remote: :5175
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          Express API: :3000
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="fixed"
        elevation={1}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', gap: 2 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            {isAuthenticated && (
              <IconButton
                color="inherit"
                edge="start"
                aria-label="Open navigation menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                sx={{ display: { md: 'none' } }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <HubIcon color="primary" />
            <Typography variant="h6" fontWeight={700} noWrap>
              Microfrontend POC
            </Typography>
            <Chip
              label="Host Shell"
              size="small"
              color="primary"
              variant="outlined"
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            />
          </Stack>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <Tooltip title="Common Express + SQLite API status">
              <Chip
                size="small"
                icon={
                  apiHealthy ? (
                    <CheckCircleOutlineIcon fontSize="small" />
                  ) : (
                    <ErrorOutlineIcon fontSize="small" />
                  )
                }
                label={
                  apiHealthy === null
                    ? 'API Checking...'
                    : apiHealthy
                      ? 'API Connected'
                      : 'API Offline'
                }
                color={apiHealthy ? 'success' : apiHealthy === false ? 'error' : 'default'}
                variant="outlined"
              />
            </Tooltip>

            {isAuthenticated && user && (
              <>
                <Chip
                  label={`${user.displayName} (${user.role})`}
                  size="small"
                  color="secondary"
                  variant="outlined"
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                />
                <Button
                  variant="outlined"
                  color="inherit"
                  size="small"
                  startIcon={<LogoutIcon />}
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            )}
          </Stack>
        </Toolbar>
      </AppBar>

      {isAuthenticated && (
        <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
            }}
          >
            {drawerContent}
          </Drawer>
          <Drawer
            variant="permanent"
            open
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
            }}
          >
            {drawerContent}
          </Drawer>
        </Box>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          width: isAuthenticated ? { md: `calc(100% - ${DRAWER_WIDTH}px)` } : '100%',
        }}
      >
        <Toolbar />
        {children}
      </Box>

      {notification && (
        <Snackbar
          open
          autoHideDuration={4000}
          onClose={() => setNotification(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            severity={notification.severity}
            variant="filled"
            onClose={() => setNotification(null)}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
}
