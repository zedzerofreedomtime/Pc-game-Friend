import type { NextRequest } from "next/server";
import {
  handleRouteError,
  ok,
  optionsResponse,
  readJson,
  tooManyRequests,
  unauthorized,
} from "@/lib/http";
import { hitRateLimit } from "@/lib/redis";
import { loginSchema } from "@/modules/auth/schemas";
import { login } from "@/modules/auth/service";

export const OPTIONS = optionsResponse;

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
    const limited = await hitRateLimit(`login:${ip}`, 10, 60);
    if (limited.limited) {
      return tooManyRequests("Too many login attempts. Please try again shortly.");
    }

    const input = loginSchema.parse(await readJson(request));
    const result = await login(input);
    if (!result) return unauthorized("Invalid email or password.");

    return ok(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
