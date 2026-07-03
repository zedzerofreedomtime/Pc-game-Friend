import type { NextRequest } from "next/server";
import { forbidden, handleRouteError, notFound, ok, optionsResponse } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";
import { getOrderDetail } from "@/modules/orders/service";

export const OPTIONS = optionsResponse;

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");

    const { id } = await context.params;
    const order = await getOrderDetail(Number(id));
    if (!order) return notFound("Order not found.");
    return ok({ item: order });
  } catch (error) {
    return handleRouteError(error);
  }
}
