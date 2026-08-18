import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    define: {
      __APP_ENV__: JSON.stringify({
        VITE_BACKEND_BASE_URL: env.VITE_BACKEND_BASE_URL || 'http://localhost:8080',
        VITE_FRONTEND_NAME: env.VITE_FRONTEND_NAME || 'React',
        VITE_FRONTEND_FRAMEWORK_VERSION: env.VITE_FRONTEND_FRAMEWORK_VERSION || '19.x',
        VITE_FRONTEND_APP_VERSION: env.VITE_FRONTEND_APP_VERSION || '1.0.0-preview',
      }),
    },
  };
});
