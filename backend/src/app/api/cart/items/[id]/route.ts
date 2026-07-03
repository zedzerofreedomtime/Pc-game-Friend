import type { NextRequest } from "next/server";
import { badRequest, handleRouteError, ok, optionsResponse, readJson, unauthorized } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { updateCartItemSchema } from "@/modules/cart/schemas";
import { removeCartItem, updateCartItem } from "@/modules/cart/service";

export const OPTIONS = optionsResponse;

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    if (!user) return unauthorized();

    const { id } = await context.params;
    const input = updateCartItemSchema.parse(await readJson(request));
    const result = await updateCartItem(user.id, Number(id), input.quantity);
    if (!result.ok) return badRequest(result.message);

    return ok({ cart: result.cart });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    if (!user) return unauthorized();

    const { id } = await context.params;
    return ok({ cart: await removeCartItem(user.id, Number(id)) });
  } catch (error) {
    return handleRouteError(error);
  }
}
