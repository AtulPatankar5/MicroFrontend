import { federation } from '@module-federation/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const loginRemoteUrl = env.VITE_LOGIN_REMOTE_URL || 'http://localhost:5174/remoteEntry.js';
  const userManagementRemoteUrl =
    env.VITE_USER_MANAGEMENT_REMOTE_URL || 'http://localhost:5175/remoteEntry.js';

  return {
    plugins: [
      react(),
      federation({
        name: 'hostShell',
        filename: 'remoteEntry.js',
        dts: false,
        remotes: {
          loginRemote: {
            type: 'module',
            name: 'loginRemote',
            entry: loginRemoteUrl,
            entryGlobalName: 'loginRemote',
            shareScope: 'default',
          },
          userManagementRemote: {
            type: 'module',
            name: 'userManagementRemote',
            entry: userManagementRemoteUrl,
            entryGlobalName: 'userManagementRemote',
            shareScope: 'default',
          },
        },
        shared: {
          react: { singleton: true, eager: true, requiredVersion: '^19.0.0' },
          'react-dom': { singleton: true, eager: true, requiredVersion: '^19.0.0' },
          '@mui/material': { singleton: true, eager: true },
          '@emotion/react': { singleton: true, eager: true },
          '@emotion/styled': { singleton: true, eager: true },
        },
      }),
    ],
    server: {
      port: 5173,
      strictPort: true,
      origin: 'http://localhost:5173',
    },
    preview: {
      port: 5173,
      strictPort: true,
    },
    build: {
      target: 'esnext',
    },
  };
});
