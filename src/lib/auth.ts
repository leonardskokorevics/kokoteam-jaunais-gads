import { EMAIL_DOMAIN, PASSWORD_SUFFIX } from './supabase';

/** "  Rūķis   Pūķis " → "rūķis pūķis" */
export function normalizeElfName(name: string): string {
  return name.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Tīrs rūķa vārds saglabāšanai (atstarpes sakārtotas, reģistrs saglabāts) */
export function cleanElfName(name: string): string {
  return name.normalize('NFC').trim().replace(/\s+/g, ' ');
}

/**
 * Sintētisks e-pasts no rūķa vārda: SHA-256 no normalizētā vārda → pirmie 40 hex.
 * (Hex/base32 no paša vārda var pārsniegt 64 zīmju e-pasta lokālās daļas limitu.)
 */
export async function elfEmail(name: string): Promise<string> {
  const bytes = new TextEncoder().encode(normalizeElfName(name));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `r${hex.slice(0, 40)}@${EMAIL_DOMAIN}`;
}

/** Supabase prasa min. 6 zīmes — pievienojam slēptu sufiksu. */
export function authPassword(password: string): string {
  return password + PASSWORD_SUFFIX;
}
