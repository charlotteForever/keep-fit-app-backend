import { createHmac, timingSafeEqual } from 'crypto';

export interface SignaturePayload {
  method: string;
  path: string;
  body: string;
  timestamp: string;
  nonce: string;
}

export const buildSignatureBase = (payload: SignaturePayload): string => {
  return [
    payload.method.toUpperCase(),
    payload.path,
    payload.body,
    payload.timestamp,
    payload.nonce,
  ].join('\n');
};

export const signPayload = (payload: SignaturePayload, secret: string): string => {
  const base = buildSignatureBase(payload);
  return createHmac('sha256', secret).update(base).digest('hex');
};

export const safeCompareSignature = (actual: string, expected: string): boolean => {
  try {
    const left = Buffer.from(actual, 'hex');
    const right = Buffer.from(expected, 'hex');
    if (left.length !== right.length) return false;
    return timingSafeEqual(left, right);
  } catch {
    return false;
  }
};
