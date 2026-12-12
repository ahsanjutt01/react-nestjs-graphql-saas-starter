import { fileURLToPath, URL } from 'node:url';
import { styleText } from 'node:util';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';

function localAuthDevelopment(mode: string): Plugin {
  return {
    name: 'starter-local-auth-development',
    apply: 'serve',
    configureServer(server) {
      if (mode !== 'development' || process.env.NODE_ENV === 'production' ||
          server.config.server.host !== '127.0.0.1') return;

      const env = loadEnv(mode, server.config.envDir, ['DEV_LOGIN_', 'AUTH_ORIGIN']);
      const origin = new URL(env.AUTH_ORIGIN || 'http://127.0.0.1:5180');
      if (origin.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(origin.hostname)) return;

      const alias = new URL(origin);
      alias.hostname = origin.hostname === 'localhost' ? '127.0.0.1' : 'localhost';
      server.middlewares.use((request, response, next) => {
        const address = server.httpServer?.address();
        if (request.method === 'GET' && request.headers.accept?.includes('text/html') &&
            request.headers.host === alias.host && request.url?.startsWith('/') &&
            address && typeof address !== 'string' && address.port === Number(origin.port || 80)) {
          response.writeHead(302, {
            Location: origin.origin + request.url,
            'Cache-Control': 'no-store',
          }).end();
          return;
        }
        next();
      });

      const { DEV_LOGIN_EMAIL: email, DEV_LOGIN_PASSWORD: password, DEV_LOGIN_WORKSPACE: workspace } = env;
      if (!process.stdout.isTTY || !email || !password) return;

      server.httpServer?.once('listening', () => {
        const address = server.httpServer?.address();
        if (!address || typeof address === 'string') return;
        if (address.port !== Number(origin.port || 80)) return;

        const row = (icon: string, label: string, value: string) =>
          `  ${styleText('cyan', '│')}  ${icon}  ${styleText('bold', label.padEnd(11))} ${value}`;
        const lines = [
          '',
          styleText('cyan', '  ╭─') + styleText('bold', '  🧪  Development sign-in'),
          row('🔗', 'URL', `${origin.origin}/signin`),
          row('👤', 'Email', email),
          row('🔑', 'Password', password),
          ...(workspace ? [row('🏢', 'Workspace', workspace)] : []),
          styleText('cyan', '  ╰─────────────────────────────────────────────'),
        ];
        server.config.logger.info(lines.join('\n'));
      });
    },
  };
}

const envDir = fileURLToPath(new URL('../../', import.meta.url));

export default defineConfig(({ mode }) => ({
  envDir,
  plugins: [react(), tailwindcss(), localAuthDevelopment(mode)],
  server: {
    strictPort: true,
    proxy: {
      '/api': `http://127.0.0.1:${process.env.API_PORT ?? loadEnv(mode, envDir, 'API_PORT').API_PORT ?? '5182'}`,
    },
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
}));
