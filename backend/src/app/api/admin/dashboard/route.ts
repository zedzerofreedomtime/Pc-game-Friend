import type { NextRequest } from "next/server";
import { forbidden, handleRouteError, ok, optionsResponse } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";
import { getDashboardSummary } from "@/modules/admin/service";

export const OPTIONS = optionsResponse;

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");
    return ok(await getDashboardSummary());
  } catch (error) {
    return handleRouteError(error);
  }
}
