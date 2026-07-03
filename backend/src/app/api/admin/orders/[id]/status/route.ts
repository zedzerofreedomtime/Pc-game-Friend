import type { NextRequest } from "next/server";
import { badRequest, forbidden, handleRouteError, ok, optionsResponse, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";
import { updateOrderStatusSchema } from "@/modules/orders/schemas";
import { updateOrderStatus } from "@/modules/orders/service";

export const OPTIONS = optionsResponse;

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");

    const { id } = await context.params;
    const input = updateOrderStatusSchema.parse(await readJson(request));
    const result = await updateOrderStatus(Number(id), input.status);
    if (!result.ok) return badRequest(result.message);
    return ok({ item: result.order });
  } catch (error) {
    return handleRouteError(error);
  }
}
