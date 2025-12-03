import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        // NOTE: For local testing only – this hardcodes your Gemini API key into the bundle.
        // Prefer using an environment variable (GEMINI_API_KEY) in a real project.
        'process.env.API_KEY': JSON.stringify('AIzaSyCxj__yEQHJ8vsGjGpm8DHNYZ63mSRRyfA'),
        'process.env.GEMINI_API_KEY': JSON.stringify('AIzaSyCxj__yEQHJ8vsGjGpm8DHNYZ63mSRRyfA')
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
