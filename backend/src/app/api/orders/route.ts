import type { NextRequest } from "next/server";
import { badRequest, created, handleRouteError, optionsResponse, readJson, unauthorized } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { checkoutSchema } from "@/modules/orders/schemas";
import { createOrder } from "@/modules/orders/service";

export const OPTIONS = optionsResponse;

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (!user) return unauthorized();

    const input = checkoutSchema.parse(await readJson(request));
    const result = await createOrder(user.id, input);
    if (!result.ok) return badRequest(result.message);

    return created(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
