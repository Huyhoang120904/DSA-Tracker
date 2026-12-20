import {
  SESSION_COOKIE_NAME,
  deriveSigningSecret,
  jsonNoStore,
  parseCookie,
  verifySessionToken,
} from '../_auth.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const appKey = process.env.APP_ACCESS_KEY?.trim();
    if (!appKey) {
      return jsonNoStore({ authenticated: false, configured: false }, 200);
    }

    const secret = deriveSigningSecret(appKey, process.env.AUTH_COOKIE_SECRET);
    const token = parseCookie(request.headers.get('cookie'), SESSION_COOKIE_NAME);
    const authenticated = verifySessionToken(token, secret);

    return jsonNoStore({ authenticated, configured: true }, 200);
  } catch (err) {
    console.error('[auth/session] unexpected error:', err);
    return jsonNoStore({ authenticated: false, configured: true }, 500);
  }
}
