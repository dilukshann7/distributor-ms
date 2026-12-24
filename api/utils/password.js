import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const PREFIX = "scrypt$";
const KEY_LENGTH = 64;

export function isHashed(stored) {
  return typeof stored === "string" && stored.startsWith(PREFIX);
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(String(password), salt, KEY_LENGTH);
  return `${PREFIX}${salt}$${key.toString("hex")}`;
}

/**
 * Accounts created before hashing was added still hold plain text.
 * They are accepted once here, and the login route then replaces them.
 */
export async function verifyPassword(password, stored) {
  if (!isHashed(stored)) {
    return stored === String(password);
  }

  const [, salt, keyHex] = stored.split("$");
  const expected = Buffer.from(keyHex, "hex");
  const actual = await scrypt(String(password), salt, expected.length);
  return timingSafeEqual(expected, actual);
}
