import {
  buildSessionCookie,
  createSessionToken,
  deriveSigningSecret,
  isSecureRequest,
  jsonNoStore,
  verifyAccessKey,
} from '../_auth.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const appKey = process.env.APP_ACCESS_KEY?.trim();
    if (!appKey) {
      return jsonNoStore({ authenticated: false, error: 'AUTH_NOT_CONFIGURED' }, 503);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonNoStore({ authenticated: false, error: 'KEY_REQUIRED' }, 400);
    }

    const rawKey =
      body && typeof body === 'object' && 'key' in body
        ? (body as { key?: unknown }).key
        : undefined;

    if (typeof rawKey !== 'string' || !rawKey.trim()) {
      return jsonNoStore({ authenticated: false, error: 'KEY_REQUIRED' }, 400);
    }

    if (!verifyAccessKey(rawKey.trim(), appKey)) {
      return jsonNoStore({ authenticated: false, error: 'INVALID_KEY' }, 401);
    }

    const secret = deriveSigningSecret(appKey, process.env.AUTH_COOKIE_SECRET);
    const token = createSessionToken(secret);
    const cookie = buildSessionCookie(token, isSecureRequest(request));

    return jsonNoStore({ authenticated: true }, 200, { 'Set-Cookie': cookie });
  } catch (err) {
    console.error('[auth/login] unexpected error:', err);
    return jsonNoStore({ authenticated: false, error: 'SERVER_ERROR' }, 500);
  }
}
