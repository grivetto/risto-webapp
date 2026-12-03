import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { getConfig } from './config';

export const KITCHEN_COOKIE = 'risto_kitchen';

const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function hmacKey(): string {
  const cfg = getConfig();
  return cfg.sessionSecret || `pin:${cfg.kitchenPin}`;
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', hmacKey()).update(payload).digest('base64url');
}

export function createSessionToken(now = Date.now()): string {
  const expiresAt = now + getConfig().sessionTtlMs;
  const payload = String(expiresAt);
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined, now = Date.now()): boolean {
  if (!token) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return false;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (name) out[name] = decodeURIComponent(value);
  }
  return out;
}

export function isKitchenAuthorized(req: IncomingMessage): boolean {
  const cfg = getConfig();
  if (!cfg.kitchenPin) return false;
  const cookies = parseCookies(req.headers.cookie);
  return verifySessionToken(cookies[KITCHEN_COOKIE]);
}

export function checkKitchenPin(candidate: string): boolean {
  const cfg = getConfig();
  if (!cfg.kitchenPin) return false;
  const a = Buffer.from(candidate.trim());
  const b = Buffer.from(cfg.kitchenPin);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function clientKey(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return (raw ? raw.split(',')[0] : req.socket.remoteAddress || 'unknown').trim();
}

export function loginRateLimited(req: IncomingMessage, now = Date.now()): boolean {
  const key = clientKey(req);
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_LOGIN_ATTEMPTS;
}

export function resetLoginAttempts(req: IncomingMessage): void {
  loginAttempts.delete(clientKey(req));
}

export function buildSessionCookie(token: string, secure: boolean): string {
  const maxAgeSec = Math.floor(getConfig().sessionTtlMs / 1000);
  const parts = [
    `${KITCHEN_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function buildLogoutCookie(secure: boolean): string {
  const parts = [`${KITCHEN_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function isSecureRequest(req: IncomingMessage): boolean {
  const proto = req.headers['x-forwarded-proto'];
  const value = Array.isArray(proto) ? proto[0] : proto;
  return value === 'https' || Boolean((req.socket as { encrypted?: boolean }).encrypted);
}
