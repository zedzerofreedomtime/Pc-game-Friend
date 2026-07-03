import type { NextRequest } from "next/server";
import { created, handleRouteError, optionsResponse, readJson } from "@/lib/http";
import { registerSchema } from "@/modules/auth/schemas";
import { register } from "@/modules/auth/service";

export const OPTIONS = optionsResponse;

export async function POST(request: NextRequest) {
  try {
    const input = registerSchema.parse(await readJson(request));
    const result = await register(input);
    return result instanceof Response ? result : created(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
