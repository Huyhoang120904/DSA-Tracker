import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE_NAME = 'cadence_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export function sha256Buffer(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

export function verifyAccessKey(inputKey: string, expectedKey: string): boolean {
  if (!inputKey || !expectedKey) return false;
  const inputHash = sha256Buffer(inputKey);
  const expectedHash = sha256Buffer(expectedKey);
  return timingSafeEqual(inputHash, expectedHash);
}

export function deriveSigningSecret(appKey: string, explicitSecret?: string): string {
  const trimmed = explicitSecret?.trim();
  if (trimmed) return trimmed;
  return createHash('sha256').update(`cadence-session-signing:${appKey}`, 'utf8').digest('hex');
}

function signPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload, 'utf8').digest('hex');
}

export function createSessionToken(
  secret: string,
  nowMs: number = Date.now(),
  ttlSeconds: number = SESSION_TTL_SECONDS,
): string {
  const expSec = Math.floor(nowMs / 1000) + ttlSeconds;
  const payload = String(expSec);
  const sig = signPayload(payload, secret);
  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string,
  nowMs: number = Date.now(),
): boolean {
  if (!token || !secret) return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;

  const payload = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);
  if (!/^\d+$/.test(payload) || !/^[0-9a-f]{64}$/i.test(sigHex)) return false;

  const expSec = Number(payload);
  const nowSec = Math.floor(nowMs / 1000);
  if (!Number.isSafeInteger(expSec) || expSec <= nowSec) return false;

  const expectedHex = signPayload(payload, secret);
  const actualBuf = Buffer.from(sigHex.toLowerCase(), 'hex');
  const expectedBuf = Buffer.from(expectedHex.toLowerCase(), 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;

  return timingSafeEqual(actualBuf, expectedBuf);
}

export function parseCookie(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const k = part.slice(0, eqIdx).trim();
    if (k === name) {
      const rawVal = part.slice(eqIdx + 1).trim();
      try {
        return decodeURIComponent(rawVal);
      } catch {
        return rawVal;
      }
    }
  }
  return undefined;
}

export function isSecureRequest(request: Request): boolean {
  const proto = request.headers.get('x-forwarded-proto');
  if (proto) return proto.split(',')[0].trim().toLowerCase() === 'https';
  return request.url.startsWith('https://');
}

export function buildSessionCookie(
  token: string,
  secure: boolean,
  maxAgeSeconds: number = SESSION_TTL_SECONDS,
): string {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export function buildClearCookie(secure: boolean): string {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export function jsonNoStore(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      ...extraHeaders,
    },
  });
}
