import crypto from "node:crypto";
import { query } from "./db.server";

type User = {
  email: string;
  password: string;
};

export const userExists = async (email: string): Promise<boolean> => {
  const { rows } = await query<User>(
    "SELECT email FROM users WHERE email = $1",
    [email],
  );
  return rows.length > 0;
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const { rows } = await query<User>(
    "SELECT email, password FROM users WHERE email = $1",
    [email],
  );

  return rows[0] ?? null;
};
export const createUser = async (
  email: string,
  password: string,
): Promise<User> => {
  const { rows } = await query<User>(
    `
    INSERT INTO users (email, password)
    VALUES ($1, $2)
    RETURNING email, password
    `,
    [email, password],
  );

  return rows[0];
};

export function hashPassword(password: string) {
  return new Promise<string>((resolve, reject) => {
    crypto.pbkdf2(password, "salt", 100000, 64, "sha256", (err, derivedKey) => {
      if (err) {
        reject(err);
      } else {
        resolve(derivedKey.toString("hex"));
      }
    });
  });
}
