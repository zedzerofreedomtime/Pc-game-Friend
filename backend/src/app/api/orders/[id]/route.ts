import type { NextRequest } from "next/server";
import { handleRouteError, notFound, ok, optionsResponse, unauthorized } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { getOrderDetail } from "@/modules/orders/service";

export const OPTIONS = optionsResponse;

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    if (!user) return unauthorized();

    const { id } = await context.params;
    const order = await getOrderDetail(Number(id), user.id);
    if (!order) return notFound("Order not found.");
    return ok({ item: order });
  } catch (error) {
    return handleRouteError(error);
  }
}
