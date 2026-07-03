import type { NextRequest } from "next/server";
import { handleRouteError, ok, optionsResponse, unauthorized } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { clearCart } from "@/modules/cart/service";

export const OPTIONS = optionsResponse;

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (!user) return unauthorized();
    return ok({ cart: await clearCart(user.id) });
  } catch (error) {
    return handleRouteError(error);
  }
}
