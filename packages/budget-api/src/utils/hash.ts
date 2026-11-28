import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

// Hash a password for storage
export async function hashPassword(password: string): Promise<string> {
  // Generate a random 16-byte salt
  const salt = randomBytes(16).toString('hex');
  
  // Derive a 64-byte key
  const derivedKey: string = await scryptAsync(password, salt, 64) as string;
  
  // Return salt and hash combined so both can be saved in one DB column
  return `${salt}:${derivedKey.toString()}`;
}

// Verify a password against a stored "salt:hash" string
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, key] = storedHash.split(':');
  const keyBuffer = Buffer.from(key, 'hex');
  
  // Hash the incoming password using the original salt
  const derivedKey: string = await scryptAsync(password, salt, 64) as string;
  
  // Prevent timing attacks with constant-time comparison
  return timingSafeEqual(
    keyBuffer as unknown as Uint8Array<ArrayBuffer>,
    derivedKey as unknown as Uint8Array<ArrayBuffer>,
  );
}
