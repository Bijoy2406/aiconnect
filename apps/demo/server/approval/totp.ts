// The demo's authenticator app code: a time based one time password of RFC 6238, the six digits an authenticator app
// shows from a shared secret, renewed every 30 seconds. The demo's visitors share one secret, which the playground
// prints so a person can add it to an authenticator app, and which the end to end test reads to type the code.

import { createHmac } from 'node:crypto';

// The secret in base32, as an authenticator app takes it.
export const DEMO_TOTP_SECRET = 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP';

const STEP_SECONDS = 30;
const DIGITS = 6;
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Bytes(text: string): Buffer {
  let bits = '';
  for (const letter of text.replace(/=+$/, '').toUpperCase()) {
    const value = BASE32.indexOf(letter);
    if (value < 0) {
      throw new Error(`${letter} is not a base32 letter`);
    }
    bits += value.toString(2).padStart(5, '0');
  }
  const bytes = bits.match(/.{8}/g) ?? [];
  return Buffer.from(bytes.map((byte) => Number.parseInt(byte, 2)));
}

// The code of the 30 second step that holds `time`, in milliseconds since the epoch.
export function totpCode(secret: string, time: number): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(time / 1000 / STEP_SECONDS)));
  const hash = createHmac('sha1', base32Bytes(secret)).update(counter).digest();
  const offset = hash[hash.length - 1] & 0x0f;
  const value = (hash.readUInt32BE(offset) & 0x7fffffff) % 10 ** DIGITS;
  return String(value).padStart(DIGITS, '0');
}

// Whether `code` is the code of the step that holds `time` or of the step on either side, as authenticator apps and
// clocks drift by a few seconds.
export function totpMatches(secret: string, code: string, time: number): boolean {
  return [-1, 0, 1].some((step) => totpCode(secret, time + step * STEP_SECONDS * 1000) === code);
}
