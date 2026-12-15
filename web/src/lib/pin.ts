import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

// Team edit PIN: 4 digits, stored as salted scrypt hash.
export const PIN_PATTERN = /^\d{4}$/;
export const PIN_MAX_FAILURES = 5;
export const PIN_LOCK_MINUTES = 15;

export function hashPin(pin: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pin, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function checkPin(pin: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(pin, salt, 32);
  const expected = Buffer.from(hash, "hex");
  return expected.length === candidate.length && timingSafeEqual(candidate, expected);
}
