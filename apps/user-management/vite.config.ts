import { federation } from '@module-federation/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const publicOrigin = env.VITE_REMOTE_ORIGIN || 'http://localhost:5175';

  return {
    base: `${publicOrigin}/`,
    plugins: [
      react(),
      federation({
        name: 'userManagementRemote',
        filename: 'remoteEntry.js',
        dts: false,
        exposes: {
          './UserManagementApp': './src/App.tsx',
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
      port: 5175,
      strictPort: true,
      origin: publicOrigin,
      cors: true,
    },
    preview: {
      port: 5175,
      strictPort: true,
      cors: true,
    },
    build: {
      target: 'esnext',
    },
  };
});
