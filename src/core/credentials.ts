/** Practice accounts stay in this browser. Never store the typed password. */
export interface PracticeAccount { username: string; salt: string; hash: string; version: 1 }
export function normalizeUsername(value: string): string { return value.normalize('NFC').trim().toLocaleLowerCase('es'); }
export function validUsername(value: string): boolean { return /^[\p{L}\p{N}_.-]{2,16}$/u.test(normalizeUsername(value)); }
export function validPracticePassword(value: string): boolean { return value.length >= 4 && value.length <= 32 && !/\s/.test(value); }
const hex = (b: Uint8Array) => Array.from(b, v => v.toString(16).padStart(2,'0')).join('');
async function passwordHash(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw',new TextEncoder().encode(password.normalize('NFC')),'PBKDF2',false,['deriveBits']);
  const bytes = Uint8Array.from(salt.match(/.{2}/g)!, h => parseInt(h,16));
  return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes,iterations:120000,hash:'SHA-256'},key,256)));
}
export async function createAccount(username: string, password: string): Promise<PracticeAccount> {
  if (!validUsername(username) || !validPracticePassword(password)) throw new Error('Revisa el usuario y la contraseña.');
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return {version:1,username:normalizeUsername(username),salt,hash:await passwordHash(password,salt)};
}
export async function checkAccount(account: PracticeAccount, username: string, password: string): Promise<boolean> {
  if (normalizeUsername(username)!==account.username || !validPracticePassword(password)) return false;
  return await passwordHash(password,account.salt)===account.hash;
}
export function sanitizeAccount(raw: unknown): PracticeAccount | undefined {
  if (!raw || typeof raw!=='object') return undefined;
  const a=raw as Record<string,unknown>;
  if(a.version!==1 || typeof a.username!=='string' || !validUsername(a.username) || typeof a.salt!=='string' || !/^[a-f0-9]{32}$/.test(a.salt) || typeof a.hash!=='string' || !/^[a-f0-9]{64}$/.test(a.hash)) return undefined;
  return {version:1,username:normalizeUsername(a.username),salt:a.salt,hash:a.hash};
}
