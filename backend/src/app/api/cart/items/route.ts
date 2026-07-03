import type { NextRequest } from "next/server";
import { badRequest, handleRouteError, ok, optionsResponse, readJson, unauthorized } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { addCartItemSchema } from "@/modules/cart/schemas";
import { addCartItem } from "@/modules/cart/service";

export const OPTIONS = optionsResponse;

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (!user) return unauthorized();

    const input = addCartItemSchema.parse(await readJson(request));
    const result = await addCartItem(user.id, input.productId, input.quantity);
    if (!result.ok) return badRequest(result.message);

    return ok({ cart: result.cart });
  } catch (error) {
    return handleRouteError(error);
  }
}
