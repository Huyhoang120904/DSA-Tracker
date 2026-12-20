import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import {
  SESSION_COOKIE_NAME,
  buildClearCookie,
  buildSessionCookie,
  createSessionToken,
  deriveSigningSecret,
  parseCookie,
  verifyAccessKey,
  verifySessionToken,
} from './api/_auth';

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : null);
      } catch {
        resolve(null);
      }
    });
    req.on('error', () => resolve(null));
  });
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  cookie?: string,
) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  if (cookie) res.setHeader('Set-Cookie', cookie);
  res.end(JSON.stringify(body));
}

function cadenceDevAuthPlugin(appKey: string, cookieSecret?: string): Plugin {
  return {
    name: 'cadence-dev-auth',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url ?? '').split('?')[0];
        if (!urlPath.startsWith('/api/auth/')) {
          return next();
        }

        if (urlPath === '/api/auth/session' && req.method === 'GET') {
          if (!appKey) {
            return sendJson(res, 200, { authenticated: false, configured: false });
          }
          const secret = deriveSigningSecret(appKey, cookieSecret);
          const token = parseCookie(req.headers.cookie ?? null, SESSION_COOKIE_NAME);
          const authenticated = verifySessionToken(token, secret);
          return sendJson(res, 200, { authenticated, configured: true });
        }

        if (urlPath === '/api/auth/login' && req.method === 'POST') {
          if (!appKey) {
            return sendJson(res, 503, { authenticated: false, error: 'AUTH_NOT_CONFIGURED' });
          }
          const body = await readJsonBody(req);
          const rawKey =
            body && typeof body === 'object' && 'key' in body
              ? (body as { key?: unknown }).key
              : undefined;
          if (typeof rawKey !== 'string' || !rawKey.trim()) {
            return sendJson(res, 400, { authenticated: false, error: 'KEY_REQUIRED' });
          }
          if (!verifyAccessKey(rawKey.trim(), appKey)) {
            return sendJson(res, 401, { authenticated: false, error: 'INVALID_KEY' });
          }
          const secret = deriveSigningSecret(appKey, cookieSecret);
          const token = createSessionToken(secret);
          return sendJson(res, 200, { authenticated: true }, buildSessionCookie(token, false));
        }

        if (urlPath === '/api/auth/logout' && req.method === 'POST') {
          return sendJson(res, 200, { authenticated: false }, buildClearCookie(false));
        }

        return next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const appKey = (env.APP_ACCESS_KEY ?? process.env.APP_ACCESS_KEY ?? '').trim();
  const cookieSecret = (env.AUTH_COOKIE_SECRET ?? process.env.AUTH_COOKIE_SECRET ?? '').trim();

  return {
    plugins: [react(), cadenceDevAuthPlugin(appKey, cookieSecret)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
            if (id.includes('framer-motion') || id.includes('motion-') || id.includes('number-flow')) {
              return 'vendor-motion';
            }
            if (
              id.includes('@radix-ui') ||
              id.includes('vaul') ||
              id.includes('sonner') ||
              id.includes('lucide-react')
            ) {
              return 'vendor-ui';
            }
            if (id.includes('react-dom') || id.includes('node_modules/react/')) {
              return 'vendor-react';
            }
            return undefined;
          },
        },
      },
    },
    test: {
      globals: true,
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  };
});
