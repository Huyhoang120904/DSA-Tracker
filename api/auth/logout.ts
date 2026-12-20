import { buildClearCookie, isSecureRequest, jsonNoStore } from '../_auth.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const cookie = buildClearCookie(isSecureRequest(request));
    return jsonNoStore({ authenticated: false }, 200, { 'Set-Cookie': cookie });
  } catch (err) {
    console.error('[auth/logout] unexpected error:', err);
    return jsonNoStore({ authenticated: false }, 500);
  }
}
