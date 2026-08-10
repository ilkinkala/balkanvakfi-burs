// Balkan Vakfı — Scholarship form field sanitizers + validators (ported from
// the mobile app's src/lib/validation.ts, byte-for-byte logic).

// Passport — letters + digits, no spaces, up to 9.
export const PASSPORT_MAX = 9;
export function sanitizePassport(v: string): string {
  return v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, PASSPORT_MAX);
}
export function isValidPassport(v: string): boolean {
  return /^[A-Z0-9]{6,9}$/.test(v.trim().toUpperCase());
}

// National ID — 11 digits, TC Kimlik checksum (yabancı kimlik nos also pass).
export const NATIONAL_ID_LEN = 11;
export function sanitizeNationalId(v: string): string {
  return v.replace(/\D/g, '').slice(0, NATIONAL_ID_LEN);
}
export function isValidNationalId(v: string): boolean {
  const id = v.trim();
  if (!/^[1-9][0-9]{10}$/.test(id)) return false;
  const d = id.split('').map(Number);
  const oddSum = d[0] + d[2] + d[4] + d[6] + d[8];
  const evenSum = d[1] + d[3] + d[5] + d[7];
  const digit10 = ((oddSum * 7 - evenSum) % 10 + 10) % 10;
  if (digit10 !== d[9]) return false;
  const first10Sum = d.slice(0, 10).reduce((a, b) => a + b, 0);
  return first10Sum % 10 === d[10];
}

// Email — standard shape.
export function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

// IBAN — uppercase alphanumeric, ISO 13616 mod-97.
export const IBAN_MAX = 34;
export function sanitizeIban(v: string): string {
  return v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, IBAN_MAX);
}
export function formatIban(v: string): string {
  return sanitizeIban(v).replace(/(.{4})/g, '$1 ').trim();
}
export function isValidIban(v: string): boolean {
  const iban = sanitizeIban(v);
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{9,30}$/.test(iban)) return false;
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let remainder = 0;
  for (let i = 0; i < numeric.length; i += 7) {
    remainder = Number(String(remainder) + numeric.substr(i, 7)) % 97;
  }
  return remainder === 1;
}
