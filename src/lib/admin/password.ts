import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const OPTIONS = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, OPTIONS, (err, key) => (err ? reject(err) : resolve(key))),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64url")}.${(await derive(password, salt)).toString("base64url")}`;
}

/** Without a stored hash it does the same work and says no, so the time taken gives nothing away. */
export async function checkPassword(password: string, stored?: string) {
  const [salt, key] = (stored ?? "").split(".");
  const expected = key ? Buffer.from(key, "base64url") : randomBytes(32);
  const given = await derive(password, salt ? Buffer.from(salt, "base64url") : randomBytes(16));
  return Boolean(stored) && given.length === expected.length && timingSafeEqual(given, expected);
}
