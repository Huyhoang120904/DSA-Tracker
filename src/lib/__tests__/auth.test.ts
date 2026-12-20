import { describe, expect, it } from 'vitest';
import {
  SESSION_COOKIE_NAME,
  buildClearCookie,
  buildSessionCookie,
  createSessionToken,
  deriveSigningSecret,
  parseCookie,
  verifyAccessKey,
  verifySessionToken,
} from '../../../api/_auth';

describe('server auth helpers (api/_auth.ts)', () => {
  it('verifies access key safely with exact matching', () => {
    expect(verifyAccessKey('cadence-secret-123', 'cadence-secret-123')).toBe(true);
    expect(verifyAccessKey('cadence-secret-124', 'cadence-secret-123')).toBe(false);
    expect(verifyAccessKey('short', 'cadence-secret-123')).toBe(false);
    expect(verifyAccessKey('', 'cadence-secret-123')).toBe(false);
    expect(verifyAccessKey('anything', '')).toBe(false);
  });

  it('creates and verifies HMAC-signed expiring session tokens', () => {
    const secret = deriveSigningSecret('my-app-key', 'explicit-test-secret');
    const now = 1_797_739_000_000;
    const token = createSessionToken(secret, now, 3600);

    expect(verifySessionToken(token, secret, now + 1000)).toBe(true);
    expect(verifySessionToken(token, secret, now + 3600 * 1000)).toBe(false);
    expect(verifySessionToken(token, 'wrong-secret', now + 1000)).toBe(false);

    const tampered = token.slice(0, -1) + (token.endsWith('a') ? 'b' : 'a');
    expect(verifySessionToken(tampered, secret, now + 1000)).toBe(false);
    expect(verifySessionToken('malformed', secret, now)).toBe(false);
    expect(verifySessionToken(undefined, secret, now)).toBe(false);
  });

  it('parses session cookie cleanly among multiple cookies', () => {
    const header = `theme=dark; ${SESSION_COOKIE_NAME}=${encodeURIComponent('123.abc')}; lang=vi`;
    expect(parseCookie(header, SESSION_COOKIE_NAME)).toBe('123.abc');
    expect(parseCookie(header, 'missing')).toBeUndefined();
    expect(parseCookie(null, SESSION_COOKIE_NAME)).toBeUndefined();
  });

  it('builds secure HttpOnly session and clear cookies', () => {
    const setCookie = buildSessionCookie('999.deadbeef', true, 3600);
    expect(setCookie).toContain(`${SESSION_COOKIE_NAME}=999.deadbeef`);
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Path=/');
    expect(setCookie).toContain('Secure');
    expect(setCookie).toContain('Max-Age=3600');

    const localCookie = buildSessionCookie('999.deadbeef', false, 3600);
    expect(localCookie).not.toContain('Secure');

    const cleared = buildClearCookie(true);
    expect(cleared).toContain('Max-Age=0');
    expect(cleared).toContain('HttpOnly');
    expect(cleared).toContain('Secure');
  });
});
