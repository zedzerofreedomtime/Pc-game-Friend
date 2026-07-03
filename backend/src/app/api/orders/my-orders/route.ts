import type { NextRequest } from "next/server";
import { handleRouteError, ok, optionsResponse, unauthorized } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { listUserOrders } from "@/modules/orders/service";

export const OPTIONS = optionsResponse;

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (!user) return unauthorized();
    return ok({ items: await listUserOrders(user.id) });
  } catch (error) {
    return handleRouteError(error);
  }
}
