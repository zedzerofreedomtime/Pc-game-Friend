import { hashPassword, publicUser, signToken, verifyPassword } from "@/lib/auth";
import { query } from "@/lib/db";
import { conflict } from "@/lib/http";
import type { LoginInput, RegisterInput } from "@/modules/auth/schemas";
import { getUserByEmail } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo-data";

export async function register(input: RegisterInput) {
  const existing = await getUserByEmail(input.email);
  if (existing) {
    return conflict("Email is already registered.");
  }

  const passwordHash = await hashPassword(input.password);
  const result = await query<{
    id: number;
    name: string;
    email: string;
    role: "user" | "admin";
  }>(
    `INSERT INTO users (name, email, password_hash, phone, role)
     VALUES ($1, $2, $3, $4, 'user')
     RETURNING id, name, email, role`,
    [input.name, input.email, passwordHash, input.phone],
  );

  const user = result.rows[0];
  return {
    message: "Register successful",
    token: signToken(user),
    user: publicUser(user),
  };
}

export async function login(input: LoginInput) {
  const user = await getUserByEmail(input.email);
  if (!user) return null;

  const valid = isDemoMode()
    ? input.password === user.password_hash
    : await verifyPassword(input.password, user.password_hash);
  if (!valid) return null;

  return {
    token: signToken(user),
    user: publicUser(user),
  };
}
