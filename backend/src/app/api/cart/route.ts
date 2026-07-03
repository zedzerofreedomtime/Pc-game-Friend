import type { NextRequest } from "next/server";
import { handleRouteError, ok, optionsResponse, unauthorized } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { getCart } from "@/modules/cart/service";

export const OPTIONS = optionsResponse;

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (!user) return unauthorized();
    return ok({ cart: await getCart(user.id) });
  } catch (error) {
    return handleRouteError(error);
  }
}
