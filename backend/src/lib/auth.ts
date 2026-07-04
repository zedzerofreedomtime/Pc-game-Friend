import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { demoUsers, isDemoMode } from "@/lib/demo-data";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
};

type UserRow = AuthUser & {
  password_hash: string;
};

const tokenPayloadSchema = z.object({
  sub: z.coerce.number(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["user", "admin"]),
});

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return secret;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function signToken(user: AuthUser) {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "7d") as SignOptions["expiresIn"];

  return jwt.sign(
    {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn },
  );
}

export async function getUserByEmail(email: string) {
  if (isDemoMode()) {
    const user = demoUsers.find((item) => item.email === email.toLowerCase());
    return user ? { ...user, password_hash: user.password } : null;
  }

  const result = await query<UserRow>(
    `SELECT id, name, email, password_hash, role
     FROM users
     WHERE email = $1`,
    [email.toLowerCase()],
  );

  return result.rows[0] ?? null;
}

export async function getUserById(id: number) {
  if (isDemoMode()) {
    const user = demoUsers.find((item) => item.id === id);
    return user ? publicUser(user) : null;
  }

  const result = await query<AuthUser>(
    `SELECT id, name, email, role
     FROM users
     WHERE id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
}

export function getBearerToken(request: NextRequest) {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length);
}

export async function requireUser(request: NextRequest) {
  const token = getBearerToken(request);
  if (!token) return null;

  try {
    const payload = tokenPayloadSchema.parse(jwt.verify(token, getJwtSecret()));
    const user = await getUserById(payload.sub);
    return user;
  } catch {
    return null;
  }
}

export async function requireAdmin(request: NextRequest) {
  const user = await requireUser(request);
  if (!user || user.role !== "admin") return null;
  return user;
}

export function publicUser(user: AuthUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
