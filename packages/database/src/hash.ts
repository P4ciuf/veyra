/**
 * Password hashing helpers for the user repository.
 *
 * Argon2id parameters are fixed here and encoded into every stored hash;
 * `verifyHash` reads them back from that encoded value, so changing these
 * constants affects only hashes created afterwards, not existing ones.
 */
import argon2 from "argon2";

/**
 * Creates an Argon2id hash for a plaintext password.
 *
 * @param password - Plaintext password to hash
 * @returns The encoded hash stored in `User.passwordHash`
 */
export async function createHash(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

/**
 * Verifies a plaintext password against a stored Argon2id hash.
 *
 * @param password - Plaintext password to check
 * @param hashedPassword - Encoded hash read from `User.passwordHash`
 * @returns `true` only when the password matches the stored hash
 */
export async function verifyHash(password: string, hashedPassword: string): Promise<boolean> {
  return argon2.verify(hashedPassword, password);
}
