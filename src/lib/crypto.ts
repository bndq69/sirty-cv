// Web Crypto helpers for Cloudflare Workers (no Math.random, constant-time secret compare)

const enc = new TextEncoder();

export function generateToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export async function timingSafeEqualStrings(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(hashA, hashB);
}

export async function hashVisitorId(ip: string, userAgent: string, secretSalt: string): Promise<string> {
  const input = `seerty-visitor-v1|${secretSalt}|${ip}|${userAgent}`;
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(input));
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 8; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    enc.encode(`seerty-admin-session-v1:${secret}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

function toBase64Url(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = '';
  for (let i = 0; i < view.length; i++) bin += String.fromCharCode(view[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(input: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
    const bin = atob(padded);
    const buf = new ArrayBuffer(bin.length);
    const out = new Uint8Array(buf);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

export async function createAdminSessionCookie(secret: string, ttlSeconds = 12 * 60 * 60): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = generateToken(12);
  const payload = `${exp}.${nonce}`;
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return `${payload}.${toBase64Url(sig)}`;
}

export async function verifyAdminSessionCookie(cookieValue: string | undefined, secret: string): Promise<boolean> {
  if (!cookieValue || !secret) return false;
  const parts = cookieValue.split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, sigB64] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || !nonce || exp < Math.floor(Date.now() / 1000)) return false;
  const sigBytes = fromBase64Url(sigB64);
  if (!sigBytes) return false;
  const key = await importHmacKey(secret);
  return crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(`${expStr}.${nonce}`));
}

export function decodeAndValidatePhoto(
  base64Input: unknown,
  mimeInput: unknown,
  maxBytes: number,
): { ok: true; base64: string; mime: 'image/jpeg' | 'image/png'; bytes: Uint8Array } | { ok: true; base64: null; mime: null; bytes: null } | { ok: false; error: string } {
  if (base64Input === null || base64Input === undefined || base64Input === '') {
    return { ok: true, base64: null, mime: null, bytes: null };
  }
  if (typeof base64Input !== 'string') {
    return { ok: false, error: 'Invalid photo payload.' };
  }
  if (mimeInput !== 'image/jpeg' && mimeInput !== 'image/png') {
    return { ok: false, error: 'Only JPEG and PNG photos are supported (no WebP).' };
  }

  // Strip optional data URL prefix safely
  const cleaned = base64Input.replace(/^data:image\/(jpeg|png);base64,/, '').trim();
  if (!cleaned || cleaned.length > Math.ceil((maxBytes * 4) / 3) + 16) {
    return { ok: false, error: 'Photo exceeds maximum allowed size (500 KB).' };
  }

  let binary: string;
  try {
    binary = atob(cleaned);
  } catch {
    return { ok: false, error: 'Photo data is corrupted.' };
  }

  if (binary.length === 0 || binary.length > maxBytes) {
    return { ok: false, error: 'Photo exceeds maximum allowed size (500 KB).' };
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  // Verify real magic bytes instead of trusting claimed MIME type
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;

  if (mimeInput === 'image/jpeg' && !isJpeg) {
    return { ok: false, error: 'Photo content does not match JPEG format.' };
  }
  if (mimeInput === 'image/png' && !isPng) {
    return { ok: false, error: 'Photo content does not match PNG format.' };
  }

  return { ok: true, base64: cleaned, mime: mimeInput, bytes };
}

export function base64ToBytes(base64: string): Uint8Array {
  const bin = atob(base64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
